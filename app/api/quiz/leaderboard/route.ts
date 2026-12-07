import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Strictly internal — Admin & Moderator only
  if (!["admin", "moderator"].includes(session.user?.role || "")) {
    return NextResponse.json({ error: "Forbidden — internal admin leaderboard only" }, { status: 403 });
  }

  try {
    // 1. Get latest published/completed quiz for weekly standings
    const activeQuiz = await db.sermonQuiz.findFirst({
      where: { status: { in: ["published", "completed"] } },
      orderBy: { sermonDate: "desc" },
      select: { id: true, title: true, sermonDate: true },
    });

    let weeklyLeaderboard: any[] = [];

    if (activeQuiz) {
      const activeSubmissions = await db.quizSubmission.findMany({
        where: { quizId: activeQuiz.id },
        include: {
          member: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              profilePicture: true,
            },
          },
        },
      });

      const scoreMap: Record<number, { member: any; score: number; answered: number }> = {};
      for (const sub of activeSubmissions) {
        if (!sub.member) continue;
        const mId = sub.memberId;
        if (!scoreMap[mId]) {
          scoreMap[mId] = { member: sub.member, score: 0, answered: 0 };
        }
        scoreMap[mId].answered += 1;
        if (sub.isCorrect) scoreMap[mId].score += 1;
      }

      weeklyLeaderboard = Object.values(scoreMap)
        .filter((e) => e.score > 0 || e.answered > 0)
        .sort((a, b) => b.score - a.score || b.answered - a.answered)
        .slice(0, 25);
    }

    // 2. All-Time Leaderboard (top 30 for internal admin review)
    const allTimeMembers = await db.member.findMany({
      where: {
        status: { in: ["active", "approved"] },
        quizSubmissions: { some: {} },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        profilePicture: true,
        quizSubmissions: {
          select: { isCorrect: true },
        },
      },
    });

    const allTimeLeaderboard = allTimeMembers
      .map((m) => {
        const answered = m.quizSubmissions.length;
        const score = m.quizSubmissions.filter((s) => s.isCorrect).length;
        return {
          member: {
            id: m.id,
            firstName: m.firstName,
            lastName: m.lastName,
            profilePicture: m.profilePicture,
          },
          score,
          answered,
          accuracy: answered > 0 ? Math.round((score / answered) * 100) : 0,
        };
      })
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score || b.accuracy - a.accuracy || b.answered - a.answered)
      .slice(0, 30);

    return NextResponse.json({
      success: true,
      activeQuizTitle: activeQuiz?.title || null,
      weekly: weeklyLeaderboard,
      allTime: allTimeLeaderboard,
    });
  } catch (error: any) {
    console.error("[api/quiz/leaderboard]", error?.message);
    return NextResponse.json({ error: "Failed to load leaderboard" }, { status: 500 });
  }
}
