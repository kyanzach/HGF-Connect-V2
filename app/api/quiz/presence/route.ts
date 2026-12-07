import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { upsertQuizPresence, removeQuizPresence } from "@/lib/quizPresence";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const memberId = parseInt(session.user.id, 10);
  if (isNaN(memberId)) {
    return NextResponse.json({ error: "Invalid member" }, { status: 400 });
  }

  try {
    const body = await request.json().catch(() => ({}));

    if (body?.leave === true) {
      removeQuizPresence(memberId);
      return NextResponse.json({ ok: true });
    }

    const member = await db.member.findUnique({
      where: { id: memberId },
      select: {
        firstName: true,
        lastName: true,
        profilePicture: true,
        ageGroup: true,
      },
    });

    if (!member) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    const activity =
      body?.activity === "answering"
        ? "answering"
        : body?.activity === "viewing_quiz"
          ? "viewing_quiz"
          : "browsing_hub";

    upsertQuizPresence({
      memberId,
      firstName: member.firstName,
      lastName: member.lastName,
      profilePicture: member.profilePicture,
      ageGroup: member.ageGroup || null,
      activity,
      quizId: typeof body?.quizId === "number" ? body.quizId : null,
      quizTitle: typeof body?.quizTitle === "string" ? body.quizTitle : null,
      sermonDate: typeof body?.sermonDate === "string" ? body.sermonDate : null,
      dayNumber: typeof body?.dayNumber === "number" ? body.dayNumber : null,
      questionType: typeof body?.questionType === "string" ? body.questionType : null,
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("[api/quiz/presence]", err?.message);
    return NextResponse.json({ error: "Presence update failed" }, { status: 500 });
  }
}
