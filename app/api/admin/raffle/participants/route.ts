import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/raffle/participants
 *
 * Returns all members identified as ACTIVE in the system, using the exact
 * same segmentation logic as /admin (Admin Analytics):
 *   - Exclude archived, pending, and system/placeholder accounts (firstName === "HGF", phone === "09000000000")
 *   - status === "active" (Force Active) → ACTIVE
 *   - status === "approved" (Auto) with >= 2 attendance records AND latest attendance within 30 days → ACTIVE
 */
export async function GET() {
  const session = await auth();
  if (!session || !["admin", "moderator", "multimedia"].includes(session.user?.role || "")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const now = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const members = await db.member.findMany({
      where: {
        status: { notIn: ["archived", "pending"] },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        phone: true,
        status: true,
        ageGroup: true,
        profilePicture: true,
        attendance: {
          select: { attendanceDate: true },
        },
      },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    });

    const participants: Array<{
      id: number;
      firstName: string;
      lastName: string;
      fullName: string;
      ageGroup: string;
      profilePicture: string | null;
    }> = [];

    let adultCount = 0;
    let youthCount = 0;
    let kidsCount = 0;

    for (const m of members) {
      // Exclude system/placeholder test accounts
      if (
        m.firstName.trim().toUpperCase() === "HGF" ||
        (m.phone && m.phone.replace(/\D/g, "") === "09000000000")
      ) {
        continue;
      }

      let isActive = false;
      if (m.status === "active") {
        isActive = true;
      } else if (m.status === "approved") {
        const records = m.attendance || [];
        if (records.length >= 2) {
          const latest = Math.max(
            ...records.map((a) => (a.attendanceDate ? new Date(a.attendanceDate).getTime() : 0))
          );
          if (latest >= thirtyDaysAgo.getTime()) {
            isActive = true;
          }
        }
      }

      if (!isActive) continue;

      const ageGroup = m.ageGroup || "Adult";
      if (ageGroup === "Adult") adultCount++;
      else if (ageGroup === "Youth") youthCount++;
      else if (ageGroup === "Kids") kidsCount++;

      participants.push({
        id: m.id,
        firstName: m.firstName.trim(),
        lastName: m.lastName.trim(),
        fullName: `${m.firstName.trim()} ${m.lastName.trim()}`.trim(),
        ageGroup,
        profilePicture: m.profilePicture,
      });
    }

    return NextResponse.json({
      success: true,
      participants,
      counts: {
        all: participants.length,
        adult: adultCount,
        youth: youthCount,
        kids: kidsCount,
      },
    });
  } catch (error: any) {
    console.error("[api/admin/raffle/participants]", error?.message);
    return NextResponse.json({ error: "Failed to load active participants" }, { status: 500 });
  }
}
