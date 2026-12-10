import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const MEMBER_TYPE_LABELS: Record<string, string> = {
  FamilyMember: "Family Member",
  GrowingFriend: "Growing Friend",
  NewFriend: "New Friend",
};

function getManilaTodayISO(): string {
  // Returns YYYY-MM-DD in Asia/Manila
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function toISODate(d: Date | null | undefined): string {
  if (!d) return "";
  return d.toISOString().slice(0, 10);
}

/**
 * GET /api/raffle/participants
 *
 * PUBLIC endpoint (so the stage host can open /raffle without logging in).
 * Pulls attendees who checked in via the Attendance app for:
 *   - ?eventId=<id> (specific event)
 *   - ?date=YYYY-MM-DD (specific attendance date)
 *   - Default (auto): Today's live attendance (Manila date) if anyone has checked in today;
 *     otherwise automatically falls back to the latest Sunday Service with check-ins
 *     (e.g., previous Sunday Dec 6, 2026 for demo/testing!).
 *
 * Each participant includes: fullName, memberType, ageGroup, ministries, profilePicture.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const eventIdParam = searchParams.get("eventId");
    const dateParam = searchParams.get("date");

    const todayISO = getManilaTodayISO();

    // 1. Load recent events (Sunday Services & Special Events) with attendee counts for the host selector
    const recentEvents = await db.event.findMany({
      where: {
        eventType: { in: ["sunday_service", "special_event", "grace_night"] },
      },
      orderBy: { eventDate: "desc" },
      take: 10,
      select: {
        id: true,
        title: true,
        eventDate: true,
        eventType: true,
        _count: {
          select: { attendance: true },
        },
      },
    });

    const eventOptions = recentEvents.map((e) => ({
      id: e.id,
      title: e.title,
      eventDate: toISODate(e.eventDate),
      eventType: e.eventType,
      attendeeCount: e._count.attendance,
    }));

    // 2. Determine which event / date to pull attendance from
    let selectedEvent: (typeof eventOptions)[number] | null = null;
    let selectedDateISO = todayISO;
    let isDemoFallback = false;

    if (eventIdParam && !isNaN(parseInt(eventIdParam, 10))) {
      const targetId = parseInt(eventIdParam, 10);
      selectedEvent = eventOptions.find((e) => e.id === targetId) || null;
      if (selectedEvent) {
        selectedDateISO = selectedEvent.eventDate;
      }
    } else if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      selectedDateISO = dateParam;
      selectedEvent = eventOptions.find((e) => e.eventDate === dateParam) || null;
    } else {
      // Auto mode: check if today has any check-ins first
      const todayEvent = eventOptions.find((e) => e.eventDate === todayISO);
      const todayDateObj = new Date(`${todayISO}T00:00:00.000Z`);
      const todayCheckins = await db.attendanceRecord.count({
        where: todayEvent
          ? { OR: [{ eventId: todayEvent.id }, { attendanceDate: todayDateObj }] }
          : { attendanceDate: todayDateObj },
      });

      if (todayCheckins > 0) {
        selectedEvent = todayEvent || null;
        selectedDateISO = todayISO;
        isDemoFallback = false;
      } else {
        // Fallback to the latest Sunday Service with check-ins (e.g., previous Sunday Dec 6 for demo)
        const latestSundayWithAttendees =
          eventOptions.find((e) => e.eventType === "sunday_service" && e.attendeeCount > 0) ||
          eventOptions.find((e) => e.attendeeCount > 0) ||
          todayEvent ||
          eventOptions[0] ||
          null;

        if (latestSundayWithAttendees) {
          selectedEvent = latestSundayWithAttendees;
          selectedDateISO = latestSundayWithAttendees.eventDate;
          isDemoFallback = selectedDateISO !== todayISO;
        }
      }
    }

    // 3. Fetch attendance records for the chosen event/date
    const targetDateObj = selectedDateISO ? new Date(`${selectedDateISO}T00:00:00.000Z`) : null;
    const whereClause = selectedEvent
      ? {
          memberId: { not: null },
          OR: [
            { eventId: selectedEvent.id },
            ...(targetDateObj ? [{ attendanceDate: targetDateObj }] : []),
          ],
        }
      : targetDateObj
        ? {
            memberId: { not: null },
            attendanceDate: targetDateObj,
          }
        : { memberId: { not: null } };

    const records = await db.attendanceRecord.findMany({
      where: whereClause,
      select: {
        id: true,
        memberId: true,
        attendanceDate: true,
        member: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            type: true,
            ageGroup: true,
            profilePicture: true,
            ministries: {
              where: { status: "active" },
              select: {
                ministry: {
                  select: { name: true },
                },
              },
            },
          },
        },
      },
    });

    // 4. Deduplicate by memberId and format Type, Age Group, and Ministries
    const seenMemberIds = new Set<number>();
    const participants: Array<{
      id: number;
      firstName: string;
      lastName: string;
      fullName: string;
      memberType: string;
      ageGroup: string;
      ministries: string[];
      ministriesText: string;
      profilePicture: string | null;
      attendanceDate: string;
    }> = [];

    let adultCount = 0;
    let youthCount = 0;
    let kidsCount = 0;

    for (const rec of records) {
      const m = rec.member;
      if (!m || seenMemberIds.has(m.id)) continue;

      // Exclude system/placeholder test accounts
      if (
        m.firstName.trim().toUpperCase() === "HGF" ||
        (m.phone && m.phone.replace(/\D/g, "") === "09000000000")
      ) {
        continue;
      }

      seenMemberIds.add(m.id);

      const ageGroup = m.ageGroup || "Adult";
      if (ageGroup === "Adult") adultCount++;
      else if (ageGroup === "Youth") youthCount++;
      else if (ageGroup === "Kids") kidsCount++;

      const memberType = MEMBER_TYPE_LABELS[m.type] || String(m.type || "Family Member");
      const ministries = Array.from(
        new Set(
          (m.ministries || [])
            .map((mm) => mm.ministry?.name?.trim())
            .filter((name): name is string => Boolean(name))
        )
      ).sort((a, b) => a.localeCompare(b));

      participants.push({
        id: m.id,
        firstName: m.firstName.trim(),
        lastName: m.lastName.trim(),
        fullName: `${m.firstName.trim()} ${m.lastName.trim()}`.trim(),
        memberType,
        ageGroup,
        ministries,
        ministriesText: ministries.length > 0 ? ministries.join(", ") : "None",
        profilePicture: m.profilePicture,
        attendanceDate: toISODate(rec.attendanceDate) || selectedDateISO,
      });
    }

    participants.sort((a, b) => a.fullName.localeCompare(b.fullName));

    return NextResponse.json(
      {
        success: true,
        source: {
          eventId: selectedEvent?.id ?? null,
          eventTitle: selectedEvent?.title ?? "Attendance Check-In",
          eventDate: selectedDateISO,
          todayISO,
          isDemoFallback,
        },
        events: eventOptions,
        participants,
        counts: {
          all: participants.length,
          adult: adultCount,
          youth: youthCount,
          kids: kidsCount,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error: any) {
    console.error("[api/raffle/participants]", error?.message);
    return NextResponse.json({ error: "Failed to load attendance participants" }, { status: 500 });
  }
}
