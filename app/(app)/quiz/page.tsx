"use client";

/**
 * Quiz for Christ — Member Portal
 *
 * Provides:
 * - Sermon Replay (embedded YouTube or notes excerpt)
 * - Daily drip quiz grid (Tuesday–Saturday)
 * - Weekly Score & Points (tier tracking + progress)
 * - Perfect score reward claim modal (t-shirt size selection)
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import QuizPlayer from "@/components/quiz/QuizPlayer";
import ConfirmModal from "@/components/ConfirmModal";
import CleanYoutubePlayer from "@/components/quiz/CleanYoutubePlayer";
import ImageLightbox from "@/components/ImageLightbox";
import QuizLoading from "./loading";
import { getPresentationDownloadFilename } from "@/lib/presentationUtils";

const PRIMARY = "#4EB1CB";

interface QuizDay {
  questionId: number;
  dayNumber: number;
  label: string;
  type: string;
  typeLabel: string;
  typeEmoji: string;
  difficulty: string;
  status: "completed" | "available" | "locked" | "today" | "expired";
  score: number | null;
  isCorrect: boolean | null;
  feedback: string | null;
}

interface QuizStatus {
  active: boolean;
  attended?: boolean;
  openAccess?: boolean;
  nextUnfinishedQuiz?: {
    id: number;
    title: string;
    sermonDate: string;
    nextDayNumber: number;
    remainingCount: number;
  } | null;
  message?: string;
  isActiveQuiz?: boolean;
  isCatchup?: boolean;
  catchupExpiresAt?: string | null;
  catchupCompleted?: boolean;
  quiz?: {
    id: number;
    title: string;
    sermonDate: string;
    youtubeVideoId: string | null;
    status: string;
    eventId?: number | null;
    presentationFile?: string | null;
    presentationOriginalName?: string | null;
    presentationSlides?: any | null;
    commentary?: string | null;
    speaker?: string | null;
  };
  days?: QuizDay[];
  currentDay?: number;
  isExpired?: boolean;
  quizWeekStatus?: string;
  rewardItems?: any[];
  progress?: {
    completed: number;
    total: number;
    totalScore: number;
    isWeekComplete: boolean;
    rewardTier: "PERFECT" | "EXCELLENT" | "GOOD" | "PARTICIPANT" | null;
    rewardDisplay: { label: string; description: string; imageUrl?: string | null } | null;
    rewardClaim: {
      rewardTier: string;
      claimStatus: "unclaimed" | "claimed" | "distributed";
      claimDetails: any;
      totalScore: number;
    } | null;
  };
}

export default function MemberQuizPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [quizStatus, setQuizStatus] = useState<QuizStatus | null>(null);

  // Tab & Carousel states for Sermon Slides
  const [activeTab, setActiveTab] = useState<"video" | "slides">("video");
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  // ── Reward Claiming state ──
  const [claiming, setClaiming] = useState(false);
  const [tShirtSize, setTShirtSize] = useState("");
  const [claimPhone, setClaimPhone] = useState("");
  const [claimSuccessMsg, setClaimSuccessMsg] = useState("");
  const [claimError, setClaimError] = useState("");

  // ── Info Modal state ──
  const [infoModal, setInfoModal] = useState<{
    open: boolean;
    title: string;
    message: string | React.ReactNode;
  }>({ open: false, title: "", message: "" });

  // ── Catch-up states ──
  const [startingCatchup, setStartingCatchup] = useState(false);
  const [conflictModal, setConflictModal] = useState<{
    open: boolean;
    message: string;
    activeQuizId?: number;
  }>({ open: false, message: "" });
  const [catchupPromptModal, setCatchupPromptModal] = useState<{
    open: boolean;
    day: QuizDay | null;
  }>({ open: false, day: null });

  const [nextQuizModal, setNextQuizModal] = useState<{
    open: boolean;
    nextQuiz: NonNullable<QuizStatus["nextUnfinishedQuiz"]> | null;
  }>({ open: false, nextQuiz: null });

  const loadStatus = useCallback(async () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const quizId = params.get("quizId") || "";
      const url = quizId ? `/api/quiz/status?quizId=${quizId}` : "/api/quiz/status";
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setQuizStatus(data);
      }
    } catch (err) {
      console.error("Failed to load status:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const [activeQuestion, setActiveQuestion] = useState<any | null>(null);

  // Real-time live presence heartbeat for Super Admin Live Analytics
  useEffect(() => {
    if (authStatus !== "authenticated") return;
    const sendHeartbeat = () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      const quiz = quizStatus?.quiz;
      const payload = activeQuestion
        ? {
            activity: "answering",
            quizId: quiz?.id ?? null,
            quizTitle: quiz?.title ?? null,
            sermonDate: quiz?.sermonDate ?? null,
            dayNumber: activeQuestion.dayNumber ?? null,
            questionType: activeQuestion.typeLabel || activeQuestion.questionType || null,
          }
        : {
            activity: "viewing_quiz",
            quizId: quiz?.id ?? null,
            quizTitle: quiz?.title ?? null,
            sermonDate: quiz?.sermonDate ?? null,
            dayNumber: null,
            questionType: null,
          };
      fetch("/api/quiz/presence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => {});
    };

    sendHeartbeat();
    const timer = window.setInterval(sendHeartbeat, 12000);
    return () => {
      window.clearInterval(timer);
    };
  }, [authStatus, quizStatus?.quiz?.id, quizStatus?.quiz?.title, quizStatus?.quiz?.sermonDate, activeQuestion?.dayNumber, activeQuestion?.questionId]);

  async function handleStartCatchupDirect(targetDay?: QuizDay | null) {
    if (!quizStatus?.quiz?.id) return;
    setStartingCatchup(true);
    try {
      const res = await fetch("/api/quiz/catchup/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId: quizStatus.quiz.id }),
      });
      const data = await res.json();
      if (res.status === 409) {
        setCatchupPromptModal({ open: false, day: null });
        setConflictModal({
          open: true,
          message: data.message || "You have the chance to answer previous Sunday quiz after you finish this one, and you have 7 days to finish this one.",
          activeQuizId: data.activeQuizId,
        });
        return;
      }
      if (!res.ok) {
        setCatchupPromptModal({ open: false, day: null });
        setInfoModal({
          open: true,
          title: "Notice",
          message: data.error || "Unable to start catch-up session.",
        });
        return;
      }
      // Success! Reload status to unlock all days
      setCatchupPromptModal({ open: false, day: null });
      await loadStatus();
      if (targetDay) {
        setActiveQuestion({ ...targetDay, status: "available" });
      }
    } catch (err: any) {
      console.error("Failed to start catch-up:", err);
    } finally {
      setStartingCatchup(false);
    }
  }

  useEffect(() => {
    if (authStatus === "authenticated") {
      loadStatus();
    }
  }, [authStatus, loadStatus]);

  useEffect(() => {
    if (quizStatus?.quiz) {
      const slides = quizStatus.quiz.presentationSlides;
      const hasSlides = slides && (Array.isArray(slides) ? slides.length : JSON.parse(JSON.stringify(slides)).length) > 0;
      if (hasSlides && !quizStatus.quiz.youtubeVideoId) {
        setActiveTab("slides");
      } else {
        setActiveTab("video");
      }
    }
  }, [quizStatus]);

  async function handleStartDay(day: QuizDay) {
    if (day.status === "locked") return;
    if (day.status === "expired") {
      setCatchupPromptModal({
        open: true,
        day,
      });
      return;
    }
    if (day.status === "completed") {
      const messageContent = (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", textAlign: "left" }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "8px",
            fontSize: "0.85rem",
            fontWeight: 700,
            background: day.isCorrect ? "#eff6ff" : "#f1f5f9",
            color: day.isCorrect ? "#1e40af" : "#475569",
            width: "fit-content"
          }}>
            {day.isCorrect ? "🏆 Correct Answer! (+1 Point)" : "💡 Opportunity to Learn"}
          </div>
          
          <div style={{ color: "#334155", fontSize: "0.92rem", lineHeight: 1.5 }}>
            {day.isCorrect ? (
              <span style={{ fontWeight: 600, color: "#0f172a" }}>Awesome job! You've successfully completed this challenge.</span>
            ) : (
              <span style={{ fontWeight: 600, color: "#0f172a" }}>You have completed this challenge and gained valuable knowledge.</span>
            )}
          </div>

          {day.feedback && (
            <div style={{
              background: "#f8fafc",
              borderLeft: `3px solid ${day.isCorrect ? "#3b82f6" : "#94a3b8"}`,
              padding: "10px 12px",
              borderRadius: "0 8px 8px 0",
              fontSize: "0.85rem",
              color: "#475569",
              lineHeight: 1.4,
            }}>
              <strong style={{ display: "block", fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b", marginBottom: "4px" }}>
                Pastor's Notes / AI Feedback:
              </strong>
              "{day.feedback}"
            </div>
          )}

          {(day as any).correctAnswer && (
            <div style={{
              background: "#f0fdf4",
              borderLeft: "3px solid #16a34a",
              padding: "10px 12px",
              borderRadius: "0 8px 8px 0",
              fontSize: "0.85rem",
              color: "#166534",
            }}>
              <strong style={{ display: "block", fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#15803d", marginBottom: "6px" }}>
                🔑 Correct Verse Order (Pastors & Admins Only):
              </strong>
              {day.type === "SCRIPTURE_ORDERING" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {(day as any).correctAnswer.split(" | ").map((seg: string, sIdx: number) => (
                    <div key={sIdx} style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <span style={{ display: "inline-flex", width: "20px", height: "20px", background: "#dcfce7", color: "#166534", borderRadius: "50%", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, flexShrink: 0 }}>
                        {sIdx + 1}
                      </span>
                      <span style={{ fontWeight: 600 }}>{seg}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <span style={{ fontWeight: 600 }}>{(day as any).correctAnswer}</span>
              )}
            </div>
          )}
        </div>
      );

      setInfoModal({
        open: true,
        title: `${day.label} Complete`,
        message: messageContent,
      });
      return;
    }

    // Block play from past quiz archive view unless Open Access Mode is on or an active catch-up pass is running
    const isPastQuizView =
      !quizStatus?.openAccess &&
      !!(new URLSearchParams(window.location.search).get("quizId")) &&
      !quizStatus?.isActiveQuiz &&
      !quizStatus?.isCatchup;
    if (isPastQuizView) {
      setInfoModal({
        open: true,
        title: "Past Quiz Week",
        message: "You cannot play challenges from previous weeks. Browse the active week to play!",
      });
      return;
    }

    setLoading(true);
    // Call API helper to load specific question info
    try {
      const res = await fetch(`/api/quiz/question?id=${day.questionId}`);
      if (res.ok) {
        const qData = await res.json();
        setActiveQuestion({
          questionId: day.questionId,
          dayNumber: day.dayNumber,
          type: day.type,
          questionText: qData.questionText,
          options: qData.options,
          hint: qData.hint,
          lifelineEliminate: qData.lifelineEliminate,
          wordChunks: qData.wordChunks,
        });
      } else {
        const errData = await res.json().catch(() => ({}));
        if (errData.error === "Quiz is not active") {
          setInfoModal({
            open: true,
            title: "Quiz Week Completed! 🎉",
            message: "This weekly challenge has already ended. Don't worry! You can check all past quizzes, review correct answers, and track your progress in the Quiz Hub."
          });
          return;
        }
        throw new Error(errData.error || "Failed to load question details");
      }
    } catch (err: any) {
      setInfoModal({
        open: true,
        title: "Error",
        message: err?.message || "Could not load question details. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  const autoLaunchedDayRef = useRef<string | null>(null);
  useEffect(() => {
    if (typeof window === "undefined" || !quizStatus) return;
    const params = new URLSearchParams(window.location.search);
    const targetDay = params.get("day");
    const targetKey = `${quizStatus.quiz?.id || ""}:${targetDay || ""}`;
    if (targetDay && autoLaunchedDayRef.current !== targetKey) {
      const dayNum = parseInt(targetDay, 10);
      const matchedDay = quizStatus.days?.find((d) => d.dayNumber === dayNum);
      if (matchedDay && matchedDay.status !== "locked" && matchedDay.status !== "completed") {
        autoLaunchedDayRef.current = targetKey;
        handleStartDay(matchedDay);
      }
    }
  }, [quizStatus]);

  async function handleClaimReward(e: React.FormEvent) {
    e.preventDefault();
    if (!tShirtSize || !claimPhone) {
      setClaimError("Please select a size and provide a contact number.");
      return;
    }
    setClaiming(true);
    setClaimError("");
    try {
      const res = await fetch("/api/quiz/rewards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: quizStatus?.quiz?.id,
          claimDetails: { size: tShirtSize, phone: claimPhone },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setClaimSuccessMsg("Your claim details have been recorded! Bring your HGF Connect app to Sunday Service to collect your T-Shirt.");
      loadStatus();
    } catch (err: any) {
      setClaimError(err?.message || "Failed to submit claim.");
    } finally {
      setClaiming(false);
    }
  }

  if (authStatus === "loading" || loading) {
    return <QuizLoading />;
  }

  if (!quizStatus || !quizStatus.active) {
    return (
      <div style={{ minHeight: "80vh", padding: "24px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f8fafc", paddingTop: "calc(env(safe-area-inset-top) + 24px)" }}>
        <div style={{ fontSize: "4.5rem", marginBottom: "16px" }}>🧠</div>
        <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0f172a", marginBottom: "8px", textAlign: "center" }}>No Active Quiz Week</h2>
        <p style={{ color: "#64748b", fontSize: "0.95rem", textAlign: "center", maxWidth: "340px", lineHeight: 1.6, marginBottom: "24px" }}>
          The pastors are preparing this week&apos;s sermon quiz. Check back on Monday morning, or browse previous weeks!
        </p>
        <button
          onClick={() => router.push("/quiz/hub")}
          style={{ background: PRIMARY, color: "white", padding: "12px 24px", borderRadius: "12px", border: "none", fontWeight: 700, fontSize: "0.95rem", cursor: "pointer", boxShadow: `0 4px 14px ${PRIMARY}40` }}
        >
          📂 Browse Quiz Hub & Leaderboard
        </button>
      </div>
    );
  }

  const { quiz, days, progress } = quizStatus;
  const showClaimBox =
    !quizStatus.openAccess &&
    progress?.isWeekComplete &&
    progress.rewardTier === "PERFECT" &&
    progress.rewardClaim?.claimStatus === "unclaimed";

  const slides = quiz?.presentationSlides;
  const slidesArray: { image: string; video?: string | null; page: number }[] = (
    slides ? (Array.isArray(slides) ? slides : JSON.parse(JSON.stringify(slides))) : []
  ).map((s: any, idx: number) => {
    if (typeof s === "string") {
      const img = s.startsWith("/") ? s : `/uploads/presentations/slides/${s}`;
      return { image: img, video: null, page: idx + 1 };
    }
    const rawImg = s.image || s.url || "";
    const img = rawImg.startsWith("/") ? rawImg : `/uploads/presentations/slides/${rawImg}`;
    return { image: img, video: s.video || null, page: s.page ?? (idx + 1) };
  });
  const currentSlide = slidesArray[activeSlide];

  const handlePrevSlide = () => {
    if (slidesArray.length === 0) return;
    setActiveSlide((prev) => (prev > 0 ? prev - 1 : slidesArray.length - 1));
  };

  const handleNextSlide = () => {
    if (slidesArray.length === 0) return;
    setActiveSlide((prev) => (prev < slidesArray.length - 1 ? prev + 1 : 0));
  };

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh", padding: "20px 16px 120px", paddingTop: "calc(env(safe-area-inset-top) + 20px)" }}>
      {/* Brand Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px", gap: "10px" }}>
        <button
          onClick={() => router.push("/quiz/hub?tab=analytics")}
          style={{ display: "flex", alignItems: "center", gap: "10px", background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left" }}
        >
          <div style={{ width: 44, height: 44, borderRadius: "50%", background: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", color: "white", boxShadow: `0 3px 8px ${PRIMARY}30`, flexShrink: 0 }}>
            🧠
          </div>
          <div style={{ textAlign: "left" }}>
            <h1 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>HGF Quiz for Christ Page</h1>
            <span style={{ fontSize: "0.75rem", color: PRIMARY, fontWeight: 700 }}>View My Progress →</span>
          </div>
        </button>

        {/* Clear Catch-Up & Past Quizzes Button (Right side) */}
        <button
          onClick={() => router.push("/quiz/hub?tab=archive#past-quizzes-section")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
            color: "#ffffff",
            padding: "8px 14px",
            borderRadius: "14px",
            border: "none",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(2, 132, 199, 0.25)",
            whiteSpace: "nowrap",
            flexShrink: 0,
            transition: "transform 0.15s, opacity 0.15s",
          }}
          aria-label="Catch up on past quizzes"
        >
          <span style={{ fontSize: "1.1rem" }}>📁</span>
          <div style={{ textAlign: "left", lineHeight: 1.2 }}>
            <span style={{ display: "block", fontSize: "0.82rem", fontWeight: 800 }}>Past Quizzes</span>
            <span style={{ display: "block", fontSize: "0.7rem", fontWeight: 700, color: "#bae6fd" }}>Catch Up →</span>
          </div>
        </button>
      </div>

      {/* Week Title Card */}
      <div style={{
        background: quizStatus?.isCatchup
          ? "linear-gradient(135deg, #0e7490 0%, #0284c7 100%)"
          : quizStatus?.isExpired
            ? "linear-gradient(135deg, #374151 0%, #4b5563 100%)"
            : "linear-gradient(135deg, #0f2d3d 0%, #1a5276 100%)",
        borderRadius: "20px",
        padding: "20px",
        color: "white",
        boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
        marginBottom: "20px"
      }}>
        <span style={{
          background: quizStatus?.isCatchup
            ? "rgba(255,255,255,0.25)"
            : quizStatus?.isExpired
              ? "rgba(255,255,255,0.15)"
              : `${PRIMARY}30`,
          color: quizStatus?.isCatchup
            ? "#ffffff"
            : quizStatus?.isExpired
              ? "#d1d5db"
              : PRIMARY,
          fontSize: "0.7rem",
          fontWeight: 700,
          padding: "4px 10px",
          borderRadius: "20px",
          border: quizStatus?.isCatchup
            ? "1px solid rgba(255,255,255,0.4)"
            : quizStatus?.isExpired
              ? "1px solid rgba(255,255,255,0.2)"
              : `1px solid ${PRIMARY}40`
        }}>
          {quizStatus?.isCatchup
            ? "🎯 7-DAY CATCH-UP WINDOW"
            : quizStatus?.isExpired
              ? "COMPLETED WEEK"
              : "ACTIVE QUIZ WEEK"}
        </span>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 800, marginTop: "8px", marginBottom: "6px", lineHeight: 1.4 }}>
          {quiz?.title ? quiz.title.split(/ — | - /)[0] : ""}
        </h2>
        <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.7)", margin: 0 }}>
          Sermon Date: {quiz?.sermonDate ? new Date(quiz.sermonDate).toLocaleDateString("en-PH", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) : ""}
        </p>
      </div>

      {/* Catch-Up Active Banner */}
      {quizStatus?.isCatchup && (
        <div style={{
          background: "linear-gradient(135deg, #ecfeff 0%, #e0f2fe 100%)",
          border: "1px solid #7dd3fc",
          borderRadius: "16px",
          padding: "16px",
          marginBottom: "20px",
          display: "flex",
          alignItems: "flex-start",
          gap: "12px",
          boxShadow: "0 2px 8px rgba(14, 116, 144, 0.08)",
        }}>
          <span style={{ fontSize: "1.6rem", lineHeight: 1 }}>⏳</span>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: "0.9rem", color: "#0369a1", display: "block", marginBottom: "4px" }}>
              7-Day Catch-Up Window Active
            </strong>
            <p style={{ fontSize: "0.82rem", color: "#0c4a6e", margin: "0 0 6px", lineHeight: 1.45 }}>
              All 7 challenges for this Sunday sermon are unlocked! Take your time to study the Word and answer at your own pace — all at once or across the 7 days.
            </p>
            {quizStatus?.catchupExpiresAt && (
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#0284c7", background: "white", padding: "3px 8px", borderRadius: "8px", border: "1px solid #bae6fd", display: "inline-block" }}>
                ⏰ Window expires: {new Date(quizStatus.catchupExpiresAt).toLocaleDateString("en-PH", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Expired Week Banner */}
      {quizStatus?.isExpired && !quizStatus?.isCatchup && (
        <div style={{
          background: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
          border: "1.5px solid #fcd34d",
          borderRadius: "18px",
          padding: "18px",
          marginBottom: "20px",
          display: "flex",
          alignItems: "flex-start",
          gap: "14px",
          boxShadow: "0 2px 10px rgba(245, 158, 11, 0.12)",
        }}>
          <span style={{ fontSize: "1.8rem", lineHeight: 1 }}>⏰</span>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: "0.95rem", color: "#92400e", display: "block", marginBottom: "4px" }}>
              This quiz week has ended, but you can still catch up!
            </strong>
            <p style={{ fontSize: "0.82rem", color: "#a16207", lineHeight: 1.45, margin: "0 0 12px" }}>
              {(progress?.completed ?? 0) > 0
                ? `You've completed ${progress?.completed}/7 challenges. Start a 7-day catch-up pass to finish the rest at your own pace!`
                : "You missed this Sunday quiz, but you can unlock a 7-day personal catch-up pass to play all 7 challenges and boost your total score!"
              }
            </p>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
              <button
                onClick={() => handleStartCatchupDirect()}
                disabled={startingCatchup}
                style={{
                  background: "linear-gradient(135deg, #0e7490 0%, #0284c7 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "12px",
                  padding: "9px 18px",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: startingCatchup ? "not-allowed" : "pointer",
                  boxShadow: "0 4px 12px rgba(14, 116, 144, 0.3)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  transition: "all 0.2s",
                }}
              >
                {startingCatchup ? "⏳ Activating Pass..." : "🎯 Start 7-Day Catch-Up Pass"}
              </button>
              <button
                onClick={() => router.push("/quiz/hub?tab=archive#past-quizzes-section")}
                style={{
                  background: "#ffffff",
                  color: "#0369a1",
                  border: "1.5px solid #bae6fd",
                  borderRadius: "12px",
                  padding: "8px 14px",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                }}
              >
                📁 View All Past Quizzes →
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Tabs / Sermon Replay & Slides */}
      {(() => {
        const hasSlides = slidesArray.length > 0;

        if (!quiz?.youtubeVideoId && !hasSlides) return null;

        return (
          <div style={{ background: "white", borderRadius: "20px", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", marginBottom: "20px", padding: "16px" }}>
            <h3 style={{ fontSize: "0.85rem", fontWeight: 800, color: "#475569", marginBottom: "14px", display: "flex", alignItems: "center", gap: "6px" }}>
              📖 Sermon Study Guide
            </h3>

            {hasSlides && quiz?.youtubeVideoId && (
              <div style={{ display: "flex", gap: "8px", background: "#f1f5f9", borderRadius: "10px", padding: "4px", marginBottom: "16px" }}>
                <button
                  onClick={() => setActiveTab("video")}
                  style={{
                    flex: 1,
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "none",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    background: activeTab === "video" ? "#fff" : "transparent",
                    color: activeTab === "video" ? "#0f172a" : "#64748b",
                    boxShadow: activeTab === "video" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                    transition: "all 0.2s",
                  }}
                >
                  📺 Livestream Replay
                </button>
                <button
                  onClick={() => setActiveTab("slides")}
                  style={{
                    flex: 1,
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "none",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    background: activeTab === "slides" ? "#fff" : "transparent",
                    color: activeTab === "slides" ? "#0f172a" : "#64748b",
                    boxShadow: activeTab === "slides" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                    transition: "all 0.2s",
                  }}
                >
                  📽️ Sermon Slides
                </button>
              </div>
            )}

            {activeTab === "video" && quiz?.youtubeVideoId ? (
              <CleanYoutubePlayer videoId={quiz.youtubeVideoId} />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {/* Commentary Text */}
                {quiz?.commentary && (
                  <div style={{ background: "#f8fafc", borderRadius: "12px", padding: "16px", border: "1px solid #edf2f7", fontSize: "0.9rem", color: "#334155", maxHeight: "250px", overflowY: "auto" }}>
                    <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "8px", letterSpacing: "0.05em" }}>
                      📝 Sermon Commentary & Takeaways
                    </span>
                    {renderFormattedCommentary(quiz.commentary)}
                  </div>
                )}

                {/* Slide Carousel (Below Text) */}
                {slidesArray.length > 0 && (
                  <div>
                    <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "8px", letterSpacing: "0.05em" }}>
                      📽️ Sermon Slide Deck ({slidesArray.length} Slides)
                    </span>
                    
                    {/* Aspect Ratio 16:9 Frame */}
                    <div style={{ position: "relative", width: "100%", paddingBottom: "56.25%", background: "#000", borderRadius: "12px", overflow: "hidden" }}>
                      {currentSlide?.video ? (
                        <div style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "#000", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <video
                            key={currentSlide.video}
                            src={currentSlide.video}
                            poster={currentSlide.image}
                            controls
                            playsInline
                            style={{ width: "100%", height: "100%", objectFit: "contain" }}
                          >
                            <source src={currentSlide.video} type="video/mp4" />
                            Your browser does not support playing this embedded video.
                          </video>
                        </div>
                      ) : (
                        <img
                          src={currentSlide?.image}
                          alt={`Sermon slide ${activeSlide + 1}`}
                          onClick={() => setLightboxSrc(currentSlide?.image || "")}
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                            cursor: "zoom-in",
                          }}
                        />
                      )}

                      {/* Slide controls overlay */}
                      {slidesArray.length > 1 && (
                        <>
                          <button
                            onClick={() => setActiveSlide((prev) => (prev > 0 ? prev - 1 : slidesArray.length - 1))}
                            style={{
                              position: "absolute",
                              left: "8px",
                              top: "50%",
                              transform: "translateY(-50%)",
                              background: "rgba(0,0,0,0.6)",
                              color: "#fff",
                              border: "none",
                              width: "36px",
                              height: "36px",
                              borderRadius: "50%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "1.1rem",
                              cursor: "pointer",
                              zIndex: 10,
                            }}
                          >
                            ◀
                          </button>
                          <button
                            onClick={() => setActiveSlide((prev) => (prev < slidesArray.length - 1 ? prev + 1 : 0))}
                            style={{
                              position: "absolute",
                              right: "8px",
                              top: "50%",
                              transform: "translateY(-50%)",
                              background: "rgba(0,0,0,0.6)",
                              color: "#fff",
                              border: "none",
                              width: "36px",
                              height: "36px",
                              borderRadius: "50%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "1.1rem",
                              cursor: "pointer",
                              zIndex: 10,
                            }}
                          >
                            ▶
                          </button>
                        </>
                      )}

                      {/* Page Indicator Overlay */}
                      <div style={{ position: "absolute", top: "8px", right: "8px", background: "rgba(0,0,0,0.6)", color: "#fff", padding: "4px 8px", borderRadius: "6px", fontSize: "0.72rem", fontWeight: 700, zIndex: 11 }}>
                        Slide {activeSlide + 1} of {slidesArray.length}
                      </div>
                    </div>

                    {/* Thumbnail Strip */}
                    {slidesArray.length > 1 && (
                      <div style={{ display: "flex", gap: "8px", overflowX: "auto", marginTop: "10px", paddingBottom: "6px", scrollBehavior: "smooth" }}>
                        {slidesArray.map((slideObj, i: number) => (
                          <button
                            key={i}
                            onClick={() => setActiveSlide(i)}
                            style={{
                              flexShrink: 0,
                              width: "80px",
                              height: "45px",
                              borderRadius: "6px",
                              overflow: "hidden",
                              border: activeSlide === i ? `2px solid ${PRIMARY}` : "2px solid transparent",
                              padding: 0,
                              background: "#000",
                              cursor: "pointer",
                              position: "relative",
                            }}
                          >
                            <img
                              src={slideObj.image}
                              alt={`Thumb ${i + 1}`}
                              style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                            {slideObj.video && (
                              <span
                                style={{
                                  position: "absolute",
                                  bottom: "2px",
                                  left: "2px",
                                  background: "rgba(2, 132, 199, 0.9)",
                                  color: "white",
                                  fontSize: "0.55rem",
                                  padding: "1px 3px",
                                  borderRadius: "3px",
                                  fontWeight: 800,
                                }}
                              >
                                🎬
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Download Button */}
                {quiz?.presentationFile && (() => {
                  const downloadFilename = getPresentationDownloadFilename({
                    title: quiz.title,
                    commentary: quiz.commentary,
                    presentationFile: quiz.presentationFile,
                    presentationOriginalName: quiz.presentationOriginalName,
                  });
                  const downloadUrl = quiz.eventId
                    ? `/api/events/${quiz.eventId}/presentation/download`
                    : quiz.presentationFile;

                  return (
                    <a
                      href={downloadUrl}
                      download={downloadFilename}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "8px",
                        background: PRIMARY,
                        color: "white",
                        padding: "12px",
                        borderRadius: "10px",
                        textDecoration: "none",
                        fontWeight: 700,
                        fontSize: "0.88rem",
                        boxShadow: `0 4px 10px ${PRIMARY}30`,
                        textAlign: "center",
                      }}
                    >
                      {quiz.presentationFile.toLowerCase().endsWith(".zip")
                        ? "📥 Download Sermon Assets (.zip)"
                        : quiz.presentationFile.toLowerCase().endsWith(".pdf")
                        ? "📥 Download Sermon Slide Deck (.pdf)"
                        : "📥 Download Sermon Slide Deck (.pptx)"}
                    </a>
                  );
                })()}
              </div>
            )}
          </div>
        );
      })()}

      {/* Weekly Progress & Points */}
      <div style={{ background: "white", borderRadius: "20px", padding: "18px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", marginBottom: "20px" }}>
        <h3 style={{ fontSize: "0.85rem", fontWeight: 800, color: "#475569", marginBottom: "12px" }}>
          📈 Weekly Progress & Points
        </h3>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", color: "#64748b", marginBottom: "6px" }}>
          <span>Completed: {progress?.completed}/7 days</span>
          <span style={{ fontWeight: 700, color: "#0f172a" }}>Score: {progress?.totalScore}/7</span>
        </div>
        {/* Progress Bar */}
        <div style={{ width: "100%", height: "8px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden", marginBottom: "16px" }}>
          <div style={{ width: `${((progress?.completed || 0) / 7) * 100}%`, height: "100%", background: PRIMARY, borderRadius: "10px", transition: "width 0.4s ease" }} />
        </div>

        {/* Reward info */}
        {progress?.isWeekComplete ? (
          <div style={{ background: `${PRIMARY}10`, border: `1px solid ${PRIMARY}30`, borderRadius: "12px", padding: "12px 14px", display: "flex", gap: "10px", alignItems: "center" }}>
            {progress.rewardDisplay?.imageUrl ? (
              <div style={{ width: 44, height: 44, borderRadius: "8px", overflow: "hidden", flexShrink: 0, border: "1px solid #cbd5e1" }}>
                <img
                  src={progress.rewardDisplay.imageUrl.startsWith("http") || progress.rewardDisplay.imageUrl.startsWith("/") ? progress.rewardDisplay.imageUrl : `/uploads/${progress.rewardDisplay.imageUrl}`}
                  alt="Reward"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            ) : (
              <div style={{ fontSize: "1.8rem", flexShrink: 0 }}>
                {progress.rewardTier === "PERFECT" ? "🏆" : "🎁"}
              </div>
            )}
            <div style={{ flex: 1 }}>
              <strong style={{ fontSize: "0.88rem", color: "#0f172a", display: "block" }}>
                {progress.rewardDisplay?.label}
              </strong>
              <span style={{ fontSize: "0.8rem", color: "#475569" }}>
                {progress.rewardDisplay?.description}
              </span>
            </div>
          </div>
        ) : (
          <p style={{ color: "#64748b", fontSize: "0.8rem", margin: 0, fontStyle: "italic", textAlign: "center" }}>
            Complete all 7 days to unlock your weekly reward tier!
          </p>
        )}

        {/* Announced Weekly Rewards Preview */}
        {quizStatus.rewardItems && quizStatus.rewardItems.length > 0 && (
          <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #f1f5f9" }}>
            <h4 style={{ fontSize: "0.78rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "10px" }}>
              🎁 This Week's Prizes
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {quizStatus.rewardItems.map((item: any) => {
                const tierLabels: Record<string, string> = {
                  PERFECT: "🏆 Perfect (7/7)",
                  EXCELLENT: "🌟 Excellent (6/7)",
                  GOOD: "👏 Good (5/7 or 4/7)",
                  PARTICIPANT: "🙏 Participant",
                };
                return (
                  <div key={item.id} style={{ display: "flex", alignItems: "center", gap: "10px", background: "#f8fafc", padding: "8px 10px", borderRadius: "10px" }}>
                    {item.imageUrl ? (
                      <div style={{ width: 36, height: 36, borderRadius: "6px", overflow: "hidden", flexShrink: 0, border: "1px solid #e2e8f0" }}>
                        <img
                          src={item.imageUrl.startsWith("http") || item.imageUrl.startsWith("/") ? item.imageUrl : `/uploads/${item.imageUrl}`}
                          alt="Prize"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      </div>
                    ) : (
                      <div style={{ fontSize: "1.3rem", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", background: "#f1f5f9", borderRadius: "6px", flexShrink: 0 }}>
                        {item.rewardTier === "PERFECT" ? "🏆" : "🎁"}
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "4px" }}>
                        <strong style={{ fontSize: "0.82rem", color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.title}</strong>
                        <span style={{ fontSize: "0.68rem", fontWeight: 700, color: item.rewardTier === "PERFECT" ? "#d97706" : "#2563eb", background: item.rewardTier === "PERFECT" ? "#fef3c7" : "#eff6ff", padding: "2px 6px", borderRadius: "4px", flexShrink: 0 }}>
                          {tierLabels[item.rewardTier] || item.rewardTier}
                        </span>
                      </div>
                      {item.description && (
                        <p style={{ margin: "2px 0 0", fontSize: "0.75rem", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical" }}>
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Claim Reward Box for PERFECT score */}
      {showClaimBox && (
        <div style={{ background: "white", borderRadius: "20px", padding: "20px", border: `2px solid ${PRIMARY}`, boxShadow: "0 4px 20px rgba(78,177,203,0.15)", marginBottom: "20px" }}>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", marginBottom: "6px" }}>
            🎉 Claim Your T-Shirt!
          </h3>
          <p style={{ fontSize: "0.82rem", color: "#475569", lineHeight: 1.5, marginBottom: "16px" }}>
            You got a perfect score! Let us know your T-shirt size and contact number so we can prepare your prize.
          </p>
          {claimSuccessMsg ? (
            <p style={{ color: "#16a34a", fontSize: "0.85rem", fontWeight: 600, margin: 0 }}>
              {claimSuccessMsg}
            </p>
          ) : (
            <form onSubmit={handleClaimReward} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>T-Shirt Size</label>
                <select
                  value={tShirtSize}
                  onChange={(e) => setTShirtSize(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", outline: "none", fontSize: "0.9rem" }}
                  required
                >
                  <option value="">Select Size...</option>
                  <option value="XS">Extra Small (XS)</option>
                  <option value="S">Small (S)</option>
                  <option value="M">Medium (M)</option>
                  <option value="L">Large (L)</option>
                  <option value="XL">Extra Large (XL)</option>
                  <option value="XXL">Double Extra Large (XXL)</option>
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>Contact Number</label>
                <input
                  type="tel"
                  value={claimPhone}
                  onChange={(e) => setClaimPhone(e.target.value)}
                  placeholder="e.g. 09171234567"
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" }}
                  required
                />
              </div>
              {claimError && <p style={{ color: "#ef4444", fontSize: "0.8rem", margin: 0 }}>{claimError}</p>}
              <button
                type="submit"
                disabled={claiming}
                style={{ background: PRIMARY, color: "white", padding: "12px", borderRadius: "10px", border: "none", fontWeight: 700, cursor: "pointer", marginTop: "4px" }}
              >
                {claiming ? "Submitting..." : "Submit Claim"}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Claimed Status Box */}
      {progress?.isWeekComplete && progress.rewardClaim?.claimStatus === "claimed" && (
        <div style={{ background: "white", borderRadius: "20px", padding: "16px", border: "1px solid #e2e8f0", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", marginBottom: "20px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ fontSize: "1.8rem" }}>👕</div>
          <div>
            <strong style={{ fontSize: "0.88rem", color: "#0f172a", display: "block" }}>T-Shirt Claim Details Submitted</strong>
            <span style={{ fontSize: "0.8rem", color: "#64748b" }}>
              Size: {progress.rewardClaim.claimDetails?.size} | Status: Pending distribution this Sunday
            </span>
          </div>
        </div>
      )}

      {/* Claimed Status Box - Distributed */}
      {progress?.isWeekComplete && progress.rewardClaim?.claimStatus === "distributed" && (
        <div style={{ background: "white", borderRadius: "20px", padding: "16px", border: "1px solid #e2e8f0", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", marginBottom: "20px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ fontSize: "1.8rem" }}>✅</div>
          <div>
            <strong style={{ fontSize: "0.88rem", color: "#0f172a", display: "block" }}>Reward Received!</strong>
            <span style={{ fontSize: "0.8rem", color: "#16a34a", fontWeight: 600 }}>
              Reward distributed successfully. Thank you for playing!
            </span>
          </div>
        </div>
      )}

      {/* Daily Quiz Grid */}
      <h3 style={{ fontSize: "0.85rem", fontWeight: 800, color: "#475569", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        📅 Daily Challenges
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {days?.map((day) => {
          const isCompleted = day.status === "completed";
          const isLocked = day.status === "locked";
          const isToday = day.status === "today";
          const isAvailable = day.status === "available";
          const isDayExpired = day.status === "expired";
          const isPastQuizView = !!(typeof window !== "undefined" && new URLSearchParams(window.location.search).get("quizId")) && !quizStatus?.isActiveQuiz && !quizStatus?.isCatchup;

          return (
            <button
              key={day.questionId}
              onClick={() => handleStartDay(day)}
              disabled={isLocked || isDayExpired}
              style={{
                width: "100%",
                padding: "16px",
                borderRadius: "16px",
                background: "white",
                border: isToday
                  ? `2px solid ${PRIMARY}`
                  : "1px solid #e2e8f0",
                boxShadow: isToday
                  ? `0 0 15px ${PRIMARY}25`
                  : "0 1px 3px rgba(0,0,0,0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                textAlign: "left",
              cursor: isLocked || isDayExpired ? "not-allowed" : "pointer",
                opacity: isLocked || isDayExpired ? 0.65 : 1,
                outline: "none",
                transition: "transform 0.15s, border-color 0.15s",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                {/* Status Indicator */}
                <div style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  background: isCompleted
                    ? (day.isCorrect ? "#16a34a15" : "#dc262615")
                    : (isToday ? `${PRIMARY}15` : (isAvailable ? `${PRIMARY}10` : "#f1f5f9")),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.1rem",
                }}>
                  {isCompleted ? (day.isCorrect ? "✅" : "😅") : day.typeEmoji}
                </div>

                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <strong style={{ fontSize: "0.9rem", color: "#0f172a" }}>{day.label}</strong>
                    {isToday && (
                      <span style={{ background: PRIMARY, color: "white", fontSize: "0.6rem", fontWeight: 800, padding: "2px 6px", borderRadius: "10px", textTransform: "uppercase" }}>
                        Today
                      </span>
                    )}
                    {isAvailable && (
                      <span style={{ background: `${PRIMARY}20`, color: PRIMARY, fontSize: "0.6rem", fontWeight: 800, padding: "2px 6px", borderRadius: "10px", textTransform: "uppercase" }}>
                        {quizStatus?.openAccess ? "Open" : "Catch-up"}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: "0.78rem", color: "#64748b", display: "block", marginTop: "2px" }}>
                    {day.typeLabel} · <span style={{ color: "#475569" }}>{day.difficulty}</span>
                  </span>
                </div>
              </div>

              <div>
                {isCompleted ? (
                  <span style={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    padding: "4px 8px",
                    borderRadius: "8px",
                    background: day.isCorrect ? "#16a34a15" : "#64748b15",
                    color: day.isCorrect ? "#16a34a" : "#64748b",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px"
                  }}>
                    {day.isCorrect ? "🏆 +1 Point" : "💡 Learned"}
                  </span>
                ) : isLocked ? (
                  <span style={{ fontSize: "1.1rem" }}>🔒</span>
                ) : isDayExpired ? (
                  <span style={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    padding: "4px 8px",
                    borderRadius: "8px",
                    background: "#fef2f2",
                    color: "#dc2626",
                    display: "inline-flex",
                    alignItems: "center"
                  }}>
                    Missed
                  </span>
                ) : isPastQuizView ? (
                  <span style={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    padding: "4px 8px",
                    borderRadius: "8px",
                    background: "#f1f5f9",
                    color: "#94a3b8",
                    display: "inline-flex",
                    alignItems: "center"
                  }}>
                    Not Played
                  </span>
                ) : (
                  <span style={{ fontSize: "0.8rem", color: PRIMARY, fontWeight: 700 }}>PLAY →</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Question Player */}
      {activeQuestion && (
        <QuizPlayer
          key={activeQuestion.questionId}
          question={activeQuestion}
          openAccess={quizStatus?.openAccess ?? true}
          onComplete={() => {
            const finishedDay = activeQuestion.dayNumber;
            const finishedId = activeQuestion.questionId;
            const daysList = quizStatus?.days || [];
            const remainingPlayable = daysList.filter(
              (d) =>
                d.questionId !== finishedId &&
                d.status !== "completed" &&
                d.status !== "locked" &&
                d.status !== "expired"
            );
            // Prefer next day in sequence (e.g. Q6 -> Q7), otherwise wrap to earliest open item (e.g. Q7 -> Q1)
            const nextDay =
              remainingPlayable.find((d) => d.dayNumber > finishedDay) ||
              (quizStatus?.openAccess ? remainingPlayable[0] : null) ||
              null;

            const nextQuiz = quizStatus?.nextUnfinishedQuiz || null;
            loadStatus();

            if (nextDay) {
              // Seamlessly advance straight to the next open quiz item
              handleStartDay(nextDay);
              return;
            }

            setActiveQuestion(null);
            if (quizStatus?.openAccess && nextQuiz) {
              setNextQuizModal({ open: true, nextQuiz });
            }
          }}
          onClose={() => setActiveQuestion(null)}
        />
      )}

      {/* Continue to Next Sermon Quiz Modal (zero-friction flow after Quiz 7) */}
      <ConfirmModal
        open={nextQuizModal.open}
        title="Continue to Next Quiz?"
        message={
          nextQuizModal.nextQuiz ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "left" }}>
              <p style={{ margin: 0, color: "#0f172a", fontWeight: 700, fontSize: "0.95rem" }}>
                {nextQuizModal.nextQuiz.title.split(/ — | - /)[0]}
              </p>
              <p style={{ margin: 0, color: "#475569", fontSize: "0.85rem", lineHeight: 1.45 }}>
                {new Date(nextQuizModal.nextQuiz.sermonDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}{" "}
                · {nextQuizModal.nextQuiz.remainingCount} item{nextQuizModal.nextQuiz.remainingCount > 1 ? "s" : ""} ready to play.
              </p>
            </div>
          ) : (
            "Ready for the next Sunday sermon quiz?"
          )
        }
        confirmLabel="Continue"
        cancelLabel="Not Now"
        confirmColor={PRIMARY}
        onConfirm={() => {
          const target = nextQuizModal.nextQuiz;
          setNextQuizModal({ open: false, nextQuiz: null });
          if (target) {
            window.location.href = `/quiz?quizId=${target.id}&day=${target.nextDayNumber}`;
          }
        }}
        onCancel={() => setNextQuizModal({ open: false, nextQuiz: null })}
      />

      {/* Custom Info Modal */}
      <ConfirmModal
        open={infoModal.open}
        title={infoModal.title}
        message={infoModal.message}
        confirmLabel="Close"
        confirmColor="teal"
        cancelLabel={null}
        onConfirm={() => setInfoModal({ open: false, title: "", message: "" })}
        onCancel={() => setInfoModal({ open: false, title: "", message: "" })}
      />

      {/* Catch-Up Prompt Modal (when clicking a missed day) */}
      <ConfirmModal
        open={catchupPromptModal.open}
        title="🎯 Start 7-Day Catch-Up Pass"
        message={
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", textAlign: "left" }}>
            <p style={{ margin: 0, color: "#334155", fontSize: "0.92rem", lineHeight: 1.5 }}>
              This challenge is from a past Sunday sermon. Would you like to activate your 7-day personal catch-up pass to unlock all 7 challenges and answer at your own pace?
            </p>
            <div style={{ background: "#f0fdfa", border: "1px solid #ccfbf1", borderRadius: "10px", padding: "10px 12px", display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "0.82rem", color: "#0f766e" }}>
                ⏳ <strong>7-Day Window:</strong> Complete all questions at your convenience.
              </span>
              <span style={{ fontSize: "0.82rem", color: "#0f766e" }}>
                🏆 <strong>Full Credit:</strong> Correct answers directly boost your All-Time score!
              </span>
            </div>
          </div>
        }
        confirmLabel="Start 7-Day Catch-Up"
        cancelLabel="Cancel"
        confirmColor={PRIMARY}
        loading={startingCatchup}
        onConfirm={() => handleStartCatchupDirect(catchupPromptModal.day)}
        onCancel={() => setCatchupPromptModal({ open: false, day: null })}
      />

      {/* Polite Conflict Modal */}
      <ConfirmModal
        open={conflictModal.open}
        title="🕊️ One Quiz at a Time"
        message={
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", textAlign: "left" }}>
            <p style={{ margin: 0, color: "#1e293b", fontSize: "0.92rem", lineHeight: 1.55 }}>
              {conflictModal.message}
            </p>
          </div>
        }
        confirmLabel={conflictModal.activeQuizId ? "Go to Active Quiz" : "Understood"}
        cancelLabel={conflictModal.activeQuizId ? "Close" : null}
        confirmColor={PRIMARY}
        onConfirm={() => {
          const activeId = conflictModal.activeQuizId;
          setConflictModal({ open: false, message: "", activeQuizId: undefined });
          if (activeId && activeId !== quizStatus?.quiz?.id) {
            router.push(`/quiz?quizId=${activeId}`);
          }
        }}
        onCancel={() => setConflictModal({ open: false, message: "", activeQuizId: undefined })}
      />

      {lightboxSrc && (
        <ImageLightbox
          src={currentSlide?.image || lightboxSrc}
          videoSrc={currentSlide?.video || null}
          videoType="video/mp4"
          onClose={() => setLightboxSrc(null)}
          onPrev={handlePrevSlide}
          onNext={handleNextSlide}
          currentIndex={activeSlide}
          totalSlides={slidesArray.length}
        />
      )}
    </div>
  );
}

// ── Commentary Formatter Helpers ──
function renderFormattedCommentary(text: string) {
  if (!text) return null;
  const lines = text.split("\n");
  return lines.map((line, idx) => {
    let cleanLine = line.trim();
    if (!cleanLine) return <div key={idx} style={{ height: "12px" }} />;

    if (cleanLine.startsWith("###")) {
      return (
        <h4 key={idx} style={{ fontSize: "0.95rem", fontWeight: 700, color: "#1e293b", marginTop: "14px", marginBottom: "6px" }}>
          {cleanLine.replace("###", "").trim()}
        </h4>
      );
    }
    if (cleanLine.startsWith("##")) {
      return (
        <h3 key={idx} style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", marginTop: "18px", marginBottom: "8px" }}>
          {cleanLine.replace("##", "").trim()}
        </h3>
      );
    }
    if (cleanLine.startsWith("#")) {
      return (
        <h2 key={idx} style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0f172a", marginTop: "22px", marginBottom: "10px" }}>
          {cleanLine.replace("#", "").trim()}
        </h2>
      );
    }

    if (cleanLine.startsWith("* ") || cleanLine.startsWith("- ")) {
      const bulletText = cleanLine.substring(2).trim();
      return (
        <li key={idx} style={{ marginLeft: "14px", marginBottom: "4px", fontSize: "0.85rem", color: "#475569", lineHeight: 1.45 }}>
          {parseBoldText(bulletText)}
        </li>
      );
    }

    return (
      <p key={idx} style={{ fontSize: "0.85rem", color: "#475569", lineHeight: 1.45, margin: "0 0 8px 0" }}>
        {parseBoldText(cleanLine)}
      </p>
    );
  });
}

function parseBoldText(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      return <strong key={i} style={{ fontWeight: 700, color: "#0f172a" }}>{part}</strong>;
    }
    return part;
  });
}
