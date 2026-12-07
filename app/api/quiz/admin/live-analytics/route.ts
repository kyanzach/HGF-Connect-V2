import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getActiveQuizPresences } from "@/lib/quizPresence";

export const dynamic = "force-dynamic";

const TYPE_LABELS: Record<string, string> = {
  MULTIPLE_CHOICE: "Balloon Pop",
  TREE_OF_LIFE: "Tree of Wisdom",
  FILL_IN_BLANKS: "Fill the Blanks",
  SHORT_ANSWER: "In Your Own Words",
  SCRIPTURE_ORDERING: "Verse Builder",
  TRUE_FALSE_EXPLAIN: "Defend Your Faith",
};

function getManilaDayStartUTC(): Date {
  // Manila is UTC+8 (no DST)
  const now = new Date();
  const manilaOffsetMs = 8 * 60 * 60 * 1000;
  const manilaNow = new Date(now.getTime() + manilaOffsetMs);
  manilaNow.setUTCHours(0, 0, 0, 0);
  return new Date(manilaNow.getTime() - manilaOffsetMs);
}

function getManilaHour(date: Date): number {
  const manilaOffsetMs = 8 * 60 * 60 * 1000;
  return new Date(date.getTime() + manilaOffsetMs).getUTCHours();
}

/**
 * GET /api/quiz/admin/live-analytics
 *
 * STRICTLY SUPER ADMIN ONLY (`role === "admin"`). Moderators and regular users get 403.
 */
export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Strictly Super Admin ONLY — NOT moderators
  if (session.user?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden — Super Admin access only" }, { status: 403 });
  }

  try {
    const now = new Date();
    const todayStartUtc = getManilaDayStartUTC();
    const fifteenMinAgo = new Date(now.getTime() - 15 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [recentSubmissions, todaySubmissions, allSubmissionsCount, allCorrectCount, uniqueAllTimeMembers, last7dSubs] =
      await Promise.all([
        // Latest 40 live submissions
        db.quizSubmission.findMany({
          orderBy: { submittedAt: "desc" },
          take: 40,
          include: {
            member: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                profilePicture: true,
                ageGroup: true,
              },
            },
            quiz: {
              select: {
                id: true,
                title: true,
                sermonDate: true,
              },
            },
            question: {
              select: {
                id: true,
                dayNumber: true,
                questionType: true,
                questionText: true,
              },
            },
          },
        }),
        // All submissions today (Manila time)
        db.quizSubmission.findMany({
          where: { submittedAt: { gte: todayStartUtc } },
          include: {
            member: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                profilePicture: true,
              },
            },
            question: {
              select: {
                questionType: true,
              },
            },
          },
        }),
        db.quizSubmission.count(),
        db.quizSubmission.count({ where: { isCorrect: true } }),
        db.quizSubmission.groupBy({
          by: ["memberId"],
        }),
        // Last 7 days submissions for sermon hotspots & challenge type accuracy
        db.quizSubmission.findMany({
          where: { submittedAt: { gte: sevenDaysAgo } },
          select: {
            memberId: true,
            quizId: true,
            isCorrect: true,
            quiz: {
              select: {
                id: true,
                title: true,
                sermonDate: true,
              },
            },
            question: {
              select: {
                questionType: true,
              },
            },
          },
        }),
      ]);

    const liveNow = getActiveQuizPresences();
    const answeringNow = liveNow.filter((p) => p.activity === "answering").length;

    // Active in last 15 minutes (submitted at least 1 answer)
    const active15mSet = new Set<number>();
    const uniqueTodaySet = new Set<number>();
    let correctToday = 0;

    // 24-hour distribution (Manila time)
    const hourlyBuckets = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      total: 0,
      correct: 0,
    }));

    // Top movers today
    const moverMap: Record<
      number,
      {
        member: { id: number; firstName: string; lastName: string; profilePicture: string | null };
        pointsToday: number;
        answeredToday: number;
        lastSubmittedAt: string;
      }
    > = {};

    for (const s of todaySubmissions) {
      uniqueTodaySet.add(s.memberId);
      if (s.submittedAt >= fifteenMinAgo) active15mSet.add(s.memberId);
      if (s.isCorrect) correctToday++;

      const hr = getManilaHour(s.submittedAt);
      if (hourlyBuckets[hr]) {
        hourlyBuckets[hr].total += 1;
        if (s.isCorrect) hourlyBuckets[hr].correct += 1;
      }

      if (s.member) {
        if (!moverMap[s.memberId]) {
          moverMap[s.memberId] = {
            member: s.member,
            pointsToday: 0,
            answeredToday: 0,
            lastSubmittedAt: s.submittedAt.toISOString(),
          };
        }
        moverMap[s.memberId].answeredToday += 1;
        if (s.isCorrect) moverMap[s.memberId].pointsToday += 1;
        if (s.submittedAt.toISOString() > moverMap[s.memberId].lastSubmittedAt) {
          moverMap[s.memberId].lastSubmittedAt = s.submittedAt.toISOString();
        }
      }
    }

    const topMoversToday = Object.values(moverMap)
      .sort((a, b) => b.pointsToday - a.pointsToday || b.answeredToday - a.answeredToday)
      .slice(0, 12);

    // Sermon hotspots (last 7 days)
    const sermonMap: Record<
      number,
      {
        quizId: number;
        title: string;
        sermonDate: string;
        submissions: number;
        correct: number;
        players: Set<number>;
      }
    > = {};

    // Challenge type stats (last 7 days)
    const typeMap: Record<string, { type: string; label: string; total: number; correct: number }> = {};

    for (const s of last7dSubs) {
      if (s.quiz) {
        if (!sermonMap[s.quizId]) {
          sermonMap[s.quizId] = {
            quizId: s.quizId,
            title: s.quiz.title,
            sermonDate: s.quiz.sermonDate.toISOString(),
            submissions: 0,
            correct: 0,
            players: new Set<number>(),
          };
        }
        sermonMap[s.quizId].submissions += 1;
        if (s.isCorrect) sermonMap[s.quizId].correct += 1;
        sermonMap[s.quizId].players.add(s.memberId);
      }

      const qType = s.question?.questionType || "MULTIPLE_CHOICE";
      if (!typeMap[qType]) {
        typeMap[qType] = {
          type: qType,
          label: TYPE_LABELS[qType] || qType,
          total: 0,
          correct: 0,
        };
      }
      typeMap[qType].total += 1;
      if (s.isCorrect) typeMap[qType].correct += 1;
    }

    const sermonHotspots = Object.values(sermonMap)
      .map((item) => ({
        quizId: item.quizId,
        title: item.title,
        sermonDate: item.sermonDate,
        submissions: item.submissions,
        uniquePlayers: item.players.size,
        accuracy: item.submissions > 0 ? Math.round((item.correct / item.submissions) * 100) : 0,
      }))
      .sort((a, b) => b.submissions - a.submissions)
      .slice(0, 10);

    const challengeTypeStats = Object.values(typeMap)
      .map((t) => ({
        ...t,
        accuracy: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);

    const recentFeed = recentSubmissions.map((s) => ({
      id: s.id,
      member: s.member,
      quizId: s.quizId,
      quizTitle: s.quiz?.title || "Sunday Sermon Quiz",
      sermonDate: s.quiz?.sermonDate ? s.quiz.sermonDate.toISOString() : null,
      dayNumber: s.question?.dayNumber ?? null,
      questionType: s.question?.questionType || null,
      questionTypeLabel: s.question?.questionType ? TYPE_LABELS[s.question.questionType] || s.question.questionType : "Challenge",
      questionPreview: s.question?.questionText ? s.question.questionText.slice(0, 100) : "",
      isCorrect: s.isCorrect,
      score: s.score,
      submittedAt: s.submittedAt.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      serverTime: now.toISOString(),
      liveNow,
      kpis: {
        onlineNow: liveNow.length,
        answeringNow,
        activeLast15m: active15mSet.size,
        submissionsToday: todaySubmissions.length,
        uniquePlayersToday: uniqueTodaySet.size,
        accuracyToday: todaySubmissions.length > 0 ? Math.round((correctToday / todaySubmissions.length) * 100) : 0,
        totalParticipantsAllTime: uniqueAllTimeMembers.length,
        totalSubmissionsAllTime: allSubmissionsCount,
        overallAccuracy: allSubmissionsCount > 0 ? Math.round((allCorrectCount / allSubmissionsCount) * 100) : 0,
      },
      recentFeed,
      topMoversToday,
      hourlyActivity: hourlyBuckets,
      sermonHotspots,
      challengeTypeStats,
    });
  } catch (error: any) {
    console.error("[api/quiz/admin/live-analytics]", error?.message);
    return NextResponse.json({ error: "Failed to load live quiz analytics" }, { status: 500 });
  }
}
