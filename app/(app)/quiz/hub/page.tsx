"use client";

/**
 * Quiz for Christ — Thanksgiving Grand Prizes & Giveaway Hub
 *
 * - Full uncropped Thanksgiving Grand Prizes & Giveaway banner (zero header overlap)
 * - Updated Grand Prizes & Raffle details (Dec 13, 2026 at HGF Church)
 * - Open Access by default: play any Sunday quiz and any of its 7 items immediately
 * - Individual "My Analytics" tab (personal scores, accuracy, type breakdown, sermon history)
 *   with zero public leaderboard or rankings (leaderboard is internal to /quiz/admin)
 */

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import ImageLightbox from "@/components/ImageLightbox";
import ConfirmModal from "@/components/ConfirmModal";
import HubLoading from "./loading";

const PRIMARY = "#4EB1CB";
const BANNER_SRC = "/quiz-grand-prizes-banner.webp";

interface QuizItemPreview {
  questionId: number;
  dayNumber: number;
  questionType: string;
  typeLabel: string;
  difficulty: string;
  previewText: string;
  answered: boolean;
  isCorrect: boolean | null;
}

interface QuizHistoryEntry {
  id: number;
  title: string;
  sermonDate: string;
  status: string;
  played: boolean;
  score: number;
  tier: string | null;
  submissionsCount: number;
  isExpired: boolean;
  openAccess?: boolean;
  catchupStatus?: "none" | "active" | "completed" | "expired";
  catchupExpiresAt?: string | null;
  hasVideo?: boolean;
  items?: QuizItemPreview[];
}

type QuizFilter = "all" | "open" | "in_progress" | "completed";

export default function QuizHubPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const isAdminOrMod = session?.user?.role === "admin" || session?.user?.role === "moderator";

  const [activeTab, setActiveTab] = useState<"quizzes" | "analytics">("quizzes");
  const [quizFilter, setQuizFilter] = useState<QuizFilter>("all");
  const [expandedQuizIds, setExpandedQuizIds] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [activeLightboxImg, setActiveLightboxImg] = useState<string | null>(null);

  // Editable cover photo state
  const [bannerUrl, setBannerUrl] = useState<string>(BANNER_SRC);
  const [coverModalOpen, setCoverModalOpen] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>(BANNER_SRC);
  const [coverSaving, setCoverSaving] = useState(false);
  const [coverError, setCoverError] = useState("");
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (coverModalOpen) {
      document.body.classList.add("hgf-modal-open");
      return () => {
        document.body.classList.remove("hgf-modal-open");
      };
    }
  }, [coverModalOpen]);

  // Quiz list & access mode
  const [quizHistory, setQuizHistory] = useState<QuizHistoryEntry[]>([]);
  const [openAccess, setOpenAccess] = useState<boolean>(true);

  // Catch-up briefing modal (only used when Admin enables Drip Mode)
  const [catchupModal, setCatchupModal] = useState<{
    open: boolean;
    quiz: QuizHistoryEntry | null;
    loading: boolean;
  }>({ open: false, quiz: null, loading: false });

  // Conflict modal (only used when Admin enables Drip Mode)
  const [conflictModal, setConflictModal] = useState<{
    open: boolean;
    message: string;
    activeQuizId?: number;
  }>({ open: false, message: "", activeQuizId: undefined });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (tabParam === "analytics" || tabParam === "stats" || tabParam === "leaderboard") {
        setActiveTab("analytics");
      } else {
        setActiveTab("quizzes");
      }
    }
  }, []);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    const ping = () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      fetch("/api/quiz/presence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activity: "browsing_hub" }),
      }).catch(() => {});
    };
    ping();
    const timer = window.setInterval(ping, 12000);
    return () => {
      window.clearInterval(timer);
    };
  }, [authStatus]);

  useEffect(() => {
    if (authStatus === "authenticated") {
      Promise.all([
        fetch("/api/quiz/history").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/quiz/admin/settings").then((r) => (r.ok ? r.json() : null)),
      ])
        .then(([historyData, settingsData]) => {
          if (Array.isArray(historyData)) {
            setQuizHistory(historyData);
            if (historyData.length > 0 && typeof historyData[0].openAccess === "boolean") {
              setOpenAccess(historyData[0].openAccess);
            }
          }
          if (settingsData?.bannerUrl) {
            setBannerUrl(settingsData.bannerUrl);
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to load hub data:", err);
          setLoading(false);
        });
    }
  }, [authStatus]);

  // Deep link: /quiz/hub?tab=archive&quizId=N
  useEffect(() => {
    if (loading || typeof window === "undefined") return;
    const qid = Number(new URLSearchParams(window.location.search).get("quizId"));
    if (!qid) return;
    const match = quizHistory.find((w) => w.id === qid);
    if (match) {
      setActiveTab("quizzes");
      if (openAccess || !match.isExpired || match.catchupStatus === "active" || (match.submissionsCount ?? 0) >= 7) {
        router.push(`/quiz?quizId=${match.id}`);
      } else {
        setCatchupModal({ open: true, quiz: match, loading: false });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  // Personal analytics (strictly individual — zero rankings or other members)
  const personalStats = useMemo(() => {
    const totalQuizzes = quizHistory.length;
    const totalPossibleItems = quizHistory.reduce(
      (sum, q) => sum + (q.items && q.items.length > 0 ? q.items.length : 7),
      0
    );
    const totalPoints = quizHistory.reduce((sum, q) => sum + (q.score || 0), 0);
    const totalAnswered = quizHistory.reduce((sum, q) => sum + (q.submissionsCount || 0), 0);
    const completedCount = quizHistory.filter((q) => (q.submissionsCount ?? 0) >= 7).length;
    const inProgressCount = quizHistory.filter(
      (q) => (q.submissionsCount ?? 0) > 0 && (q.submissionsCount ?? 0) < 7
    ).length;
    const openCount = quizHistory.filter((q) => (q.submissionsCount ?? 0) < 7).length;
    const accuracy = totalAnswered > 0 ? Math.round((totalPoints / totalAnswered) * 100) : 0;
    const completionPct =
      totalPossibleItems > 0 ? Math.min(100, Math.round((totalAnswered / totalPossibleItems) * 100)) : 0;
    const remainingItems = Math.max(0, totalPossibleItems - totalAnswered);

    // Tier counts
    const tierCounts = {
      PERFECT: 0,
      EXCELLENT: 0,
      GOOD: 0,
      PARTICIPANT: 0,
    };
    for (const q of quizHistory) {
      if ((q.submissionsCount ?? 0) >= 7 && q.tier && q.tier in tierCounts) {
        tierCounts[q.tier as keyof typeof tierCounts] += 1;
      }
    }

    // Breakdown by question type
    const typeMap: Record<string, { label: string; answered: number; correct: number; total: number }> = {};
    for (const q of quizHistory) {
      for (const item of q.items || []) {
        const key = item.typeLabel || item.questionType || "Challenge";
        if (!typeMap[key]) {
          typeMap[key] = { label: key, answered: 0, correct: 0, total: 0 };
        }
        typeMap[key].total += 1;
        if (item.answered) {
          typeMap[key].answered += 1;
          if (item.isCorrect) {
            typeMap[key].correct += 1;
          }
        }
      }
    }
    const typeBreakdown = Object.values(typeMap).sort((a, b) => b.answered - a.answered || b.total - a.total);

    // Next recommended quiz (in-progress first, then latest unstarted)
    const nextQuiz =
      quizHistory.find((q) => (q.submissionsCount ?? 0) > 0 && (q.submissionsCount ?? 0) < 7) ||
      quizHistory.find((q) => (q.submissionsCount ?? 0) === 0) ||
      null;

    return {
      totalQuizzes,
      totalPossibleItems,
      totalPoints,
      totalAnswered,
      completedCount,
      inProgressCount,
      openCount,
      accuracy,
      completionPct,
      remainingItems,
      tierCounts,
      typeBreakdown,
      nextQuiz,
    };
  }, [quizHistory]);

  if (authStatus === "loading" || loading) {
    return <HubLoading />;
  }

  function toggleExpand(quizId: number) {
    setExpandedQuizIds((prev) => ({ ...prev, [quizId]: !prev[quizId] }));
  }

  function handleOpenQuiz(week: QuizHistoryEntry, dayNumber?: number) {
    const subCount = week.submissionsCount ?? 0;
    const isCompleted = subCount >= 7;
    const canEnterDirectly =
      openAccess || !week.isExpired || week.catchupStatus === "active" || isCompleted;

    if (canEnterDirectly) {
      const target = dayNumber
        ? `/quiz?quizId=${week.id}&day=${dayNumber}`
        : `/quiz?quizId=${week.id}`;
      router.push(target);
    } else {
      setCatchupModal({ open: true, quiz: week, loading: false });
    }
  }

  async function handleConfirmCatchup() {
    if (!catchupModal.quiz) return;
    setCatchupModal((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch("/api/quiz/catchup/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId: catchupModal.quiz.id }),
      });
      const data = await res.json();

      if (res.status === 409) {
        const activeId = data.activeQuizId;
        const msg =
          data.message ||
          "Finish your current active quiz first, then you can take another Sunday quiz right after.";
        setCatchupModal({ open: false, quiz: null, loading: false });
        setConflictModal({ open: true, message: msg, activeQuizId: activeId });
        return;
      }

      if (!res.ok) {
        setCatchupModal({ open: false, quiz: null, loading: false });
        setConflictModal({ open: true, message: data.error || "Unable to start quiz session." });
        return;
      }

      const targetQuizId = catchupModal.quiz.id;
      setCatchupModal({ open: false, quiz: null, loading: false });
      router.push(`/quiz?quizId=${targetQuizId}`);
    } catch (err) {
      console.error("Failed to start catchup:", err);
      setCatchupModal({ open: false, quiz: null, loading: false });
    }
  }

  const filteredQuizzes = quizHistory.filter((week) => {
    const subCount = week.submissionsCount ?? 0;
    const isCompleted = subCount >= 7;
    const isInProgress = subCount > 0 && !isCompleted;
    if (quizFilter === "open") return !isCompleted;
    if (quizFilter === "in_progress") return isInProgress;
    if (quizFilter === "completed") return isCompleted;
    return true;
  });

  function openCoverModal() {
    setCoverFile(null);
    setCoverPreview(bannerUrl);
    setCoverError("");
    setCoverModalOpen(true);
  }

  function handleCoverFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      setCoverError("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setCoverError("Image must be 10 MB or smaller.");
      return;
    }
    setCoverError("");
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  }

  async function handleSaveCover() {
    if (coverSaving) return;
    if (!coverFile) {
      setCoverModalOpen(false);
      return;
    }
    setCoverSaving(true);
    setCoverError("");
    try {
      const fd = new FormData();
      fd.append("file", coverFile);
      const upRes = await fetch("/api/posts/upload", { method: "POST", body: fd });
      const upData = await upRes.json().catch(() => ({}));
      if (!upRes.ok || !upData.photoPath) {
        throw new Error(upData.error || "Failed to upload cover photo");
      }
      const nextUrl = `/uploads/posts/${upData.photoPath}`;

      const saveRes = await fetch("/api/quiz/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bannerUrl: nextUrl }),
      });
      const saveData = await saveRes.json().catch(() => ({}));
      if (!saveRes.ok) {
        throw new Error(saveData.error || "Failed to save cover photo");
      }

      setBannerUrl(saveData.bannerUrl || nextUrl);
      setCoverModalOpen(false);
    } catch (err: any) {
      setCoverError(err?.message || "Failed to update cover photo");
    } finally {
      setCoverSaving(false);
    }
  }

  async function handleResetDefaultCover() {
    if (coverSaving) return;
    setCoverSaving(true);
    setCoverError("");
    try {
      const saveRes = await fetch("/api/quiz/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bannerUrl: null }),
      });
      const saveData = await saveRes.json().catch(() => ({}));
      if (!saveRes.ok) {
        throw new Error(saveData.error || "Failed to reset cover photo");
      }
      setBannerUrl(saveData.bannerUrl || BANNER_SRC);
      setCoverPreview(saveData.bannerUrl || BANNER_SRC);
      setCoverFile(null);
      setCoverModalOpen(false);
    } catch (err: any) {
      setCoverError(err?.message || "Failed to reset cover photo");
    } finally {
      setCoverSaving(false);
    }
  }

  const TIER_LABELS: Record<string, string> = {
    PERFECT: "Perfect",
    EXCELLENT: "Excellent",
    GOOD: "Good Job",
    PARTICIPANT: "Participant",
  };

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh", padding: "0 0 100px", paddingTop: 0 }}>
      {/* Clean Top Bar ABOVE the Banner (zero overlap on banner image) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 14px",
          background: "#ffffff",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <button
          type="button"
          onClick={() => router.push("/feed")}
          aria-label="Back to Feed"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            background: "#f1f5f9",
            border: "1px solid #e2e8f0",
            borderRadius: "999px",
            padding: "6px 12px",
            color: "#0f172a",
            fontSize: "0.8rem",
            fontWeight: 700,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
          <span>Back to Feed</span>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "0.82rem", fontWeight: 800, color: "#0e7490", whiteSpace: "nowrap" }}>
            Quiz for Christ
          </span>
          {isAdminOrMod && (
            <button
              type="button"
              onClick={openCoverModal}
              style={{
                background: "#ecfeff",
                color: "#0e7490",
                border: "1px solid #bae6fd",
                borderRadius: "999px",
                padding: "5px 11px",
                fontSize: "0.74rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Edit Cover
            </button>
          )}
        </div>
      </div>

      {/* Full Uncropped Grand Prizes Banner — 100% visible, nothing cut off or hidden */}
      <div
        onClick={() => setActiveLightboxImg(bannerUrl)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setActiveLightboxImg(bannerUrl);
        }}
        aria-label="View full Grand Prizes & Giveaway banner"
        style={{
          width: "100%",
          background: "#0b192c",
          cursor: "zoom-in",
          lineHeight: 0,
        }}
      >
        <img
          src={bannerUrl}
          alt="Quiz for Christ Thanksgiving Party Special Grand Prizes & Giveaway"
          style={{
            width: "100%",
            height: "auto",
            display: "block",
          }}
        />
      </div>

      {/* Thanksgiving Grand Prizes & Giveaway Hero Card (cleanly below banner, zero overlap) */}
      <div style={{ padding: "14px 16px 0" }}>
        <div
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #0e7490 65%, #155e75 100%)",
            borderRadius: "20px",
            padding: "18px",
            color: "white",
            boxShadow: "0 10px 28px rgba(15, 23, 42, 0.14)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginBottom: "8px", flexWrap: "wrap" }}>
            <span
              style={{
                background: "rgba(245, 158, 11, 0.22)",
                color: "#fde68a",
                border: "1px solid rgba(251, 191, 36, 0.4)",
                fontSize: "0.7rem",
                fontWeight: 800,
                padding: "3px 10px",
                borderRadius: "999px",
                letterSpacing: "0.04em",
                whiteSpace: "nowrap",
              }}
            >
              DEC 13, 2026 · THANKSGIVING SPECIAL
            </span>
            {openAccess && (
              <span
                style={{
                  background: "rgba(255,255,255,0.14)",
                  color: "#cffafe",
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  padding: "3px 9px",
                  borderRadius: "999px",
                  whiteSpace: "nowrap",
                }}
              >
                All Quizzes Unlocked
              </span>
            )}
          </div>

          <h1 style={{ fontSize: "1.2rem", fontWeight: 800, margin: "0 0 6px", lineHeight: 1.25 }}>
            Grand Prizes &amp; Giveaway
          </h1>
          <p style={{ fontSize: "0.82rem", color: "#e0f2fe", margin: "0 0 14px", lineHeight: 1.48 }}>
            Review our Sunday sermons and answer quizzes to rack up your highest score. Top scorers win prizes and enter the Grand Prize draw, plus exciting raffle giveaways on Sunday, Dec 13 at HGF Church.
          </p>

          {/* 2 Prize Highlights */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "14px" }}>
            <div
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(251, 191, 36, 0.35)",
                borderRadius: "14px",
                padding: "11px 12px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                  <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                  <path d="M4 22h16" />
                  <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                  <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                  <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                </svg>
                <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#fde68a", whiteSpace: "nowrap" }}>
                  Grand Prizes
                </span>
              </div>
              <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "white", marginBottom: "3px", lineHeight: 1.3 }}>
                2 British Shorthair Kittens
              </div>
              <div style={{ fontSize: "0.7rem", color: "#e0f2fe", lineHeight: 1.35 }}>
                Highest scorers win prizes and enter our Grand Prize draw.
              </div>
            </div>

            <div
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: "14px",
                padding: "11px 12px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#67e8f9" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 12 20 22 4 22 4 12" />
                  <rect x="2" y="7" width="20" height="5" />
                  <line x1="12" y1="22" x2="12" y2="7" />
                  <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                  <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                </svg>
                <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#a5f3fc", whiteSpace: "nowrap" }}>
                  Prizes &amp; Raffle
                </span>
              </div>
              <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "white", marginBottom: "3px", lineHeight: 1.3 }}>
                Gadgets, Home &amp; More
              </div>
              <div style={{ fontSize: "0.7rem", color: "#e0f2fe", lineHeight: 1.35 }}>
                Headphones, speakers w/ mic, solar lights, clippers, fans, power banks, towels, umbrellas &amp; more.
              </div>
            </div>
          </div>

          {/* Personal Score Strip */}
          <div
            style={{
              display: "flex",
              background: "rgba(15, 23, 42, 0.36)",
              borderRadius: "12px",
              padding: "10px 8px",
              textAlign: "center",
              gap: "8px",
            }}
          >
            <div style={{ flex: 1, borderRight: "1px solid rgba(255,255,255,0.12)" }}>
              <span style={{ display: "block", fontSize: "1.05rem", fontWeight: 800, color: "#fde68a" }}>
                {personalStats.totalPoints}
              </span>
              <span style={{ fontSize: "0.66rem", color: "#cbd5e1", fontWeight: 600 }}>Your Points</span>
            </div>
            <div style={{ flex: 1, borderRight: "1px solid rgba(255,255,255,0.12)" }}>
              <span style={{ display: "block", fontSize: "1.05rem", fontWeight: 800, color: "#67e8f9" }}>
                {personalStats.totalAnswered}
              </span>
              <span style={{ fontSize: "0.66rem", color: "#cbd5e1", fontWeight: 600 }}>Items Done</span>
            </div>
            <div style={{ flex: 1, borderRight: "1px solid rgba(255,255,255,0.12)" }}>
              <span style={{ display: "block", fontSize: "1.05rem", fontWeight: 800, color: "white" }}>
                {personalStats.completedCount}/{personalStats.totalQuizzes}
              </span>
              <span style={{ fontSize: "0.66rem", color: "#cbd5e1", fontWeight: 600 }}>Quizzes Done</span>
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ display: "block", fontSize: "1.05rem", fontWeight: 800, color: "#86efac" }}>
                {personalStats.totalAnswered > 0 ? `${personalStats.accuracy}%` : "—"}
              </span>
              <span style={{ fontSize: "0.66rem", color: "#cbd5e1", fontWeight: 600 }}>Accuracy</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        id="past-quizzes-section"
        style={{
          display: "flex",
          borderBottom: "1px solid #e2e8f0",
          padding: "0 16px",
          marginTop: "14px",
          background: "white",
          position: "sticky",
          top: "calc(56px + env(safe-area-inset-top))",
          zIndex: 10,
          scrollMarginTop: "calc(56px + env(safe-area-inset-top) + 4px)",
        }}
      >
        <button
          type="button"
          onClick={() => {
            setActiveTab("quizzes");
            if (typeof window !== "undefined") {
              window.history.replaceState(null, "", "/quiz/hub?tab=quizzes");
            }
          }}
          style={{
            flex: 1,
            padding: "13px 0",
            background: "none",
            border: "none",
            borderBottom: activeTab === "quizzes" ? `3px solid ${PRIMARY}` : "3px solid transparent",
            color: activeTab === "quizzes" ? PRIMARY : "#64748b",
            fontWeight: 700,
            fontSize: "0.9rem",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          All Quizzes ({quizHistory.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab("analytics");
            if (typeof window !== "undefined") {
              window.history.replaceState(null, "", "/quiz/hub?tab=analytics");
            }
          }}
          style={{
            flex: 1,
            padding: "13px 0",
            background: "none",
            border: "none",
            borderBottom: activeTab === "analytics" ? `3px solid ${PRIMARY}` : "3px solid transparent",
            color: activeTab === "analytics" ? PRIMARY : "#64748b",
            fontWeight: 700,
            fontSize: "0.9rem",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          My Progress
        </button>
      </div>

      {/* Tab Panels */}
      <div style={{ padding: "14px 16px" }}>
        {activeTab === "quizzes" ? (
          <div>
            {/* Filter Pills */}
            <div
              style={{
                display: "flex",
                gap: "8px",
                overflowX: "auto",
                paddingBottom: "12px",
                scrollbarWidth: "none",
              }}
            >
              {(
                [
                  { id: "all", label: `All (${personalStats.totalQuizzes})` },
                  { id: "open", label: `Open (${personalStats.openCount})` },
                  { id: "in_progress", label: `In Progress (${personalStats.inProgressCount})` },
                  { id: "completed", label: `Completed (${personalStats.completedCount})` },
                ] as { id: QuizFilter; label: string }[]
              ).map((chip) => {
                const isActive = quizFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setQuizFilter(chip.id)}
                    style={{
                      padding: "7px 14px",
                      borderRadius: "999px",
                      border: isActive ? `1.5px solid ${PRIMARY}` : "1px solid #e2e8f0",
                      background: isActive ? "#ecfeff" : "white",
                      color: isActive ? "#0e7490" : "#475569",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Quiz List */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {filteredQuizzes.length === 0 ? (
                <div
                  style={{
                    background: "white",
                    borderRadius: "16px",
                    padding: "28px 16px",
                    textAlign: "center",
                    border: "1px solid #f1f5f9",
                  }}
                >
                  <p style={{ color: "#64748b", fontSize: "0.85rem", margin: 0 }}>
                    No quizzes match this filter yet.
                  </p>
                </div>
              ) : (
                filteredQuizzes.map((week) => {
                  const score = week.score;
                  const tier = week.tier;
                  const subCount = week.submissionsCount ?? 0;
                  const isCompleted = subCount >= 7;
                  const isLiveWeek = !week.isExpired;
                  const isExpanded = Boolean(expandedQuizIds[week.id]);
                  const cleanTitle = week.title.split(/ — | - /)[0];
                  const items = week.items || [];

                  return (
                    <div
                      key={week.id}
                      style={{
                        background: "white",
                        borderRadius: "16px",
                        padding: "14px 16px",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                        border: isLiveWeek
                          ? `1.5px solid ${PRIMARY}`
                          : isCompleted
                            ? "1px solid #bbf7d0"
                            : "1px solid #e2e8f0",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                      }}
                    >
                      {/* Title & Status Row */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ fontSize: "0.95rem", color: "#0f172a", display: "block", lineHeight: 1.35 }}>
                            {cleanTitle}
                          </strong>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "4px", flexWrap: "wrap" }}>
                            <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 500 }}>
                              {new Date(week.sermonDate).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                            {isLiveWeek && (
                              <span
                                style={{
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  color: "#0e7490",
                                  background: "#ecfeff",
                                  border: `1px solid ${PRIMARY}`,
                                  borderRadius: "6px",
                                  padding: "1px 6px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Latest Sunday
                              </span>
                            )}
                            {week.hasVideo && (
                              <span
                                style={{
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  color: "#0369a1",
                                  background: "#f0f9ff",
                                  border: "1px solid #bae6fd",
                                  borderRadius: "6px",
                                  padding: "1px 6px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Video Replay
                              </span>
                            )}
                          </div>
                        </div>

                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          {isCompleted ? (
                            <span
                              style={{
                                background: "#f0fdf4",
                                color: "#15803d",
                                border: "1px solid #bbf7d0",
                                borderRadius: "999px",
                                padding: "3px 9px",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                display: "inline-block",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {score}/7{tier ? ` · ${TIER_LABELS[tier] || tier}` : ""}
                            </span>
                          ) : subCount > 0 ? (
                            <span
                              style={{
                                background: "#f0f9ff",
                                color: "#0369a1",
                                border: "1px solid #7dd3fc",
                                borderRadius: "999px",
                                padding: "3px 9px",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                display: "inline-block",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {subCount}/7 Done
                            </span>
                          ) : (
                            <span
                              style={{
                                background: "#f0fdfa",
                                color: "#0f766e",
                                border: "1px solid #99f6e4",
                                borderRadius: "999px",
                                padding: "3px 9px",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                display: "inline-block",
                                whiteSpace: "nowrap",
                              }}
                            >
                              Open
                            </span>
                          )}
                        </div>
                      </div>

                      {/* 7-Item Quick-Jump Strip */}
                      {items.length > 0 && (
                        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                          {items.map((item) => {
                            const bg = item.answered
                              ? item.isCorrect
                                ? "#dcfce7"
                                : "#f1f5f9"
                              : "#ecfeff";
                            const border = item.answered
                              ? item.isCorrect
                                ? "#86efac"
                                : "#cbd5e1"
                              : "#bae6fd";
                            const color = item.answered
                              ? item.isCorrect
                                ? "#15803d"
                                : "#475569"
                              : "#0e7490";

                            return (
                              <button
                                key={item.questionId}
                                type="button"
                                onClick={() => handleOpenQuiz(week, item.dayNumber)}
                                title={`Item ${item.dayNumber}: ${item.typeLabel}`}
                                style={{
                                  flex: 1,
                                  height: "32px",
                                  borderRadius: "8px",
                                  border: `1px solid ${border}`,
                                  background: bg,
                                  color,
                                  fontSize: "0.75rem",
                                  fontWeight: 800,
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {item.answered ? (item.isCorrect ? "✓" : "·") : item.dayNumber}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Expandable 7-Item Preview List */}
                      {isExpanded && items.length > 0 && (
                        <div
                          style={{
                            background: "#f8fafc",
                            borderRadius: "12px",
                            border: "1px solid #e2e8f0",
                            padding: "8px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "6px",
                          }}
                        >
                          {items.map((item) => (
                            <div
                              key={item.questionId}
                              style={{
                                background: "white",
                                borderRadius: "10px",
                                border: "1px solid #f1f5f9",
                                padding: "9px 11px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "10px",
                              }}
                            >
                              <div style={{ minWidth: 0, flex: 1 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
                                  <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#0e7490", whiteSpace: "nowrap" }}>
                                    Item {item.dayNumber}
                                  </span>
                                  <span style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 600 }}>
                                    · {item.typeLabel}
                                  </span>
                                </div>
                                <div
                                  style={{
                                    fontSize: "0.78rem",
                                    color: "#334155",
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                  }}
                                >
                                  {item.previewText}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleOpenQuiz(week, item.dayNumber)}
                                style={{
                                  background: item.answered ? "#f1f5f9" : PRIMARY,
                                  color: item.answered ? "#475569" : "white",
                                  border: item.answered ? "1px solid #e2e8f0" : "none",
                                  borderRadius: "8px",
                                  padding: "6px 12px",
                                  fontSize: "0.76rem",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  whiteSpace: "nowrap",
                                  flexShrink: 0,
                                }}
                              >
                                {item.answered ? (item.isCorrect ? "Correct" : "Review") : "Play"}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Card Footer Actions */}
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "8px",
                          paddingTop: "6px",
                          borderTop: "1px solid #f1f5f9",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => toggleExpand(week.id)}
                          style={{
                            background: "#f8fafc",
                            color: "#334155",
                            border: "1px solid #e2e8f0",
                            borderRadius: "10px",
                            padding: "7px 12px",
                            fontSize: "0.78rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {isExpanded ? "Hide Items" : "Preview 7 Items"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenQuiz(week)}
                          style={{
                            background: isCompleted ? "#f1f5f9" : PRIMARY,
                            color: isCompleted ? "#334155" : "white",
                            border: isCompleted ? "1px solid #e2e8f0" : "none",
                            borderRadius: "10px",
                            padding: "8px 16px",
                            fontSize: "0.84rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {isCompleted
                            ? "Review Answers"
                            : subCount > 0
                              ? `Continue (${subCount}/7)`
                              : "Take Quiz"}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          /* ═══ Personal Analytics Tab (Individual Stats Only — No Public Leaderboard) ═══ */
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {/* Overall Mastery Card */}
            <div
              style={{
                background: "white",
                borderRadius: "18px",
                padding: "16px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                border: "1px solid #e2e8f0",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginBottom: "6px" }}>
                <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                  Your Quiz Progress
                </h3>
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 800,
                    color: "#0e7490",
                    background: "#ecfeff",
                    border: "1px solid #bae6fd",
                    borderRadius: "999px",
                    padding: "3px 10px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {personalStats.completionPct}% Completed
                </span>
              </div>
              <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0 0 12px", lineHeight: 1.45 }}>
                {personalStats.remainingItems > 0
                  ? `${personalStats.remainingItems} items left across all Sunday quizzes to boost your score.`
                  : "Amazing work! You have answered every available quiz item."}
              </p>

              {/* Progress Bar */}
              <div
                style={{
                  width: "100%",
                  height: "10px",
                  borderRadius: "999px",
                  background: "#f1f5f9",
                  overflow: "hidden",
                  marginBottom: "14px",
                }}
              >
                <div
                  style={{
                    width: `${personalStats.completionPct}%`,
                    height: "100%",
                    borderRadius: "999px",
                    background: `linear-gradient(90deg, ${PRIMARY} 0%, #0e7490 100%)`,
                    transition: "width 0.4s ease",
                  }}
                />
              </div>

              {/* 4 Personal KPI Tiles */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "12px" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748b", marginBottom: "2px" }}>
                    Total Points
                  </div>
                  <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0e7490" }}>
                    {personalStats.totalPoints}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                    Correct answers earned
                  </div>
                </div>

                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "12px" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748b", marginBottom: "2px" }}>
                    Accuracy Rate
                  </div>
                  <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#15803d" }}>
                    {personalStats.totalAnswered > 0 ? `${personalStats.accuracy}%` : "—"}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                    {personalStats.totalPoints} of {personalStats.totalAnswered} answered
                  </div>
                </div>

                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "12px" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748b", marginBottom: "2px" }}>
                    Quizzes Finished
                  </div>
                  <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0f172a" }}>
                    {personalStats.completedCount}
                    <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#94a3b8" }}>
                      /{personalStats.totalQuizzes}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                    {personalStats.inProgressCount} in progress
                  </div>
                </div>

                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "12px" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748b", marginBottom: "2px" }}>
                    Items Remaining
                  </div>
                  <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#b45309" }}>
                    {personalStats.remainingItems}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                    Open points to earn
                  </div>
                </div>
              </div>

              {personalStats.nextQuiz && (
                <button
                  type="button"
                  onClick={() => handleOpenQuiz(personalStats.nextQuiz!)}
                  style={{
                    marginTop: "12px",
                    width: "100%",
                    background: PRIMARY,
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    padding: "11px 16px",
                    fontSize: "0.86rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  {(personalStats.nextQuiz.submissionsCount ?? 0) > 0
                    ? `Continue: ${personalStats.nextQuiz.title.split(/ — | - /)[0]}`
                    : `Start Next Quiz: ${personalStats.nextQuiz.title.split(/ — | - /)[0]}`}
                </button>
              )}
            </div>

            {/* Personal Tiers Earned */}
            <div
              style={{
                background: "white",
                borderRadius: "18px",
                padding: "16px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                border: "1px solid #e2e8f0",
              }}
            >
              <h3 style={{ fontSize: "0.92rem", fontWeight: 800, color: "#0f172a", margin: "0 0 10px" }}>
                Your Completed Tiers
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", textAlign: "center" }}>
                {[
                  { label: "Perfect", sub: "7/7", count: personalStats.tierCounts.PERFECT, bg: "#fefce8", border: "#fde047", color: "#a16207" },
                  { label: "Excellent", sub: "6/7", count: personalStats.tierCounts.EXCELLENT, bg: "#f0fdf4", border: "#86efac", color: "#15803d" },
                  { label: "Good Job", sub: "5/7", count: personalStats.tierCounts.GOOD, bg: "#f0f9ff", border: "#7dd3fc", color: "#0369a1" },
                  { label: "Done", sub: "≤4/7", count: personalStats.tierCounts.PARTICIPANT, bg: "#f8fafc", border: "#cbd5e1", color: "#475569" },
                ].map((tier) => (
                  <div
                    key={tier.label}
                    style={{
                      background: tier.bg,
                      border: `1px solid ${tier.border}`,
                      borderRadius: "12px",
                      padding: "10px 6px",
                    }}
                  >
                    <div style={{ fontSize: "1.15rem", fontWeight: 800, color: tier.color }}>{tier.count}</div>
                    <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#1e293b", marginTop: "2px" }}>
                      {tier.label}
                    </div>
                    <div style={{ fontSize: "0.64rem", color: "#64748b" }}>{tier.sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Performance by Challenge Type */}
            {personalStats.typeBreakdown.length > 0 && (
              <div
                style={{
                  background: "white",
                  borderRadius: "18px",
                  padding: "16px",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                  border: "1px solid #e2e8f0",
                }}
              >
                <h3 style={{ fontSize: "0.92rem", fontWeight: 800, color: "#0f172a", margin: "0 0 4px" }}>
                  Accuracy by Challenge Type
                </h3>
                <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0 0 12px" }}>
                  See which sermon challenge styles you score highest on.
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {personalStats.typeBreakdown.map((t) => {
                    const pct = t.answered > 0 ? Math.round((t.correct / t.answered) * 100) : 0;
                    return (
                      <div key={t.label}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                          <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#1e293b" }}>{t.label}</span>
                          <span style={{ fontSize: "0.76rem", fontWeight: 700, color: t.answered > 0 ? "#0e7490" : "#94a3b8" }}>
                            {t.answered > 0 ? `${t.correct}/${t.answered} (${pct}%)` : `0/${t.total} played`}
                          </span>
                        </div>
                        <div style={{ width: "100%", height: "8px", borderRadius: "999px", background: "#f1f5f9", overflow: "hidden" }}>
                          <div
                            style={{
                              width: `${pct}%`,
                              height: "100%",
                              borderRadius: "999px",
                              background: pct >= 80 ? "#16a34a" : pct >= 50 ? PRIMARY : "#f59e0b",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sermon-by-Sermon Personal Score History */}
            <div
              style={{
                background: "white",
                borderRadius: "18px",
                padding: "16px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                border: "1px solid #e2e8f0",
              }}
            >
              <h3 style={{ fontSize: "0.92rem", fontWeight: 800, color: "#0f172a", margin: "0 0 10px" }}>
                Your Sermon Score History
              </h3>
              {quizHistory.length === 0 ? (
                <p style={{ color: "#94a3b8", fontSize: "0.82rem", margin: 0, textAlign: "center", padding: "12px" }}>
                  No quizzes taken yet. Jump into any Sunday sermon to start!
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {quizHistory.map((week) => {
                    const subCount = week.submissionsCount ?? 0;
                    const isCompleted = subCount >= 7;
                    const cleanTitle = week.title.split(/ — | - /)[0];
                    const fillPct = Math.min(100, Math.round((subCount / 7) * 100));

                    return (
                      <div
                        key={week.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          padding: "10px 12px",
                          borderRadius: "12px",
                          background: "#f8fafc",
                          border: "1px solid #f1f5f9",
                        }}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              fontSize: "0.84rem",
                              fontWeight: 700,
                              color: "#0f172a",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {cleanTitle}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "4px" }}>
                            <div style={{ flex: 1, maxWidth: "120px", height: "6px", borderRadius: "999px", background: "#e2e8f0", overflow: "hidden" }}>
                              <div
                                style={{
                                  width: `${fillPct}%`,
                                  height: "100%",
                                  borderRadius: "999px",
                                  background: isCompleted ? "#16a34a" : PRIMARY,
                                }}
                              />
                            </div>
                            <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#475569", whiteSpace: "nowrap" }}>
                              {subCount > 0 ? `${week.score} pts · ${subCount}/7` : "Not started"}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenQuiz(week)}
                          style={{
                            background: isCompleted ? "#ffffff" : PRIMARY,
                            color: isCompleted ? "#334155" : "white",
                            border: isCompleted ? "1px solid #cbd5e1" : "none",
                            borderRadius: "8px",
                            padding: "6px 12px",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                          }}
                        >
                          {isCompleted ? "Review" : subCount > 0 ? "Continue" : "Start"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Start Quiz Pass Modal (only triggered if Admin enables Drip Mode) */}
      <ConfirmModal
        open={catchupModal.open}
        title={catchupModal.quiz ? `Start Quiz: ${catchupModal.quiz.title.split(/ — | - /)[0]}` : "Start Quiz"}
        message={
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", textAlign: "left" }}>
            <p style={{ margin: 0, color: "#334155", fontSize: "0.9rem", lineHeight: 1.5 }}>
              All 7 challenges unlock immediately for 7 days and count toward your total score.
            </p>
            <p style={{ margin: 0, fontSize: "0.8rem", color: "#64748b" }}>
              You can have one active quiz at a time.
            </p>
          </div>
        }
        confirmLabel="Start Quiz"
        cancelLabel="Cancel"
        confirmColor={PRIMARY}
        loading={catchupModal.loading}
        onConfirm={handleConfirmCatchup}
        onCancel={() => setCatchupModal({ open: false, quiz: null, loading: false })}
      />

      {/* Conflict Modal (only triggered if Admin enables Drip Mode) */}
      <ConfirmModal
        open={conflictModal.open}
        title="One Quiz at a Time"
        message={
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", textAlign: "left" }}>
            <p style={{ margin: 0, color: "#1e293b", fontSize: "0.9rem", lineHeight: 1.5 }}>
              {conflictModal.message}
            </p>
          </div>
        }
        confirmLabel={conflictModal.activeQuizId ? "Go to Active Quiz" : "OK"}
        cancelLabel={conflictModal.activeQuizId ? "Close" : null}
        confirmColor={PRIMARY}
        onConfirm={() => {
          const activeId = conflictModal.activeQuizId;
          setConflictModal({ open: false, message: "", activeQuizId: undefined });
          if (activeId) {
            router.push(`/quiz?quizId=${activeId}`);
          }
        }}
        onCancel={() => setConflictModal({ open: false, message: "", activeQuizId: undefined })}
      />

      {/* Edit Cover Photo Modal (Admin/Moderator) */}
      {coverModalOpen && (
        <div
          onClick={() => {
            if (!coverSaving) setCoverModalOpen(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "520px",
              padding: "20px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.22)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <h3 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 800, color: "#0f172a" }}>
                Update Quiz Cover Photo
              </h3>
              <button
                type="button"
                onClick={() => {
                  if (!coverSaving) setCoverModalOpen(false);
                }}
                aria-label="Close"
                style={{
                  background: "#f1f5f9",
                  border: "none",
                  borderRadius: "8px",
                  width: "32px",
                  height: "32px",
                  fontSize: "1rem",
                  color: "#475569",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div
              style={{
                borderRadius: "12px",
                overflow: "hidden",
                border: "1px solid #e2e8f0",
                background: "#0b192c",
                marginBottom: "12px",
              }}
            >
              <img
                src={coverPreview}
                alt="Cover preview"
                style={{ width: "100%", height: "auto", display: "block" }}
              />
            </div>

            <input
              ref={coverInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleCoverFileSelect}
              style={{ display: "none" }}
            />

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                disabled={coverSaving}
                style={{
                  background: "#ecfeff",
                  color: "#0e7490",
                  border: "1px solid #bae6fd",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Choose New Photo
              </button>

              {bannerUrl !== BANNER_SRC && (
                <button
                  type="button"
                  onClick={handleResetDefaultCover}
                  disabled={coverSaving}
                  style={{
                    background: "#f8fafc",
                    color: "#475569",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    padding: "8px 14px",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Reset Default
                </button>
              )}
            </div>

            {coverError && (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#dc2626",
                  borderRadius: "10px",
                  padding: "8px 12px",
                  fontSize: "0.82rem",
                  marginBottom: "12px",
                }}
              >
                {coverError}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                type="button"
                onClick={() => setCoverModalOpen(false)}
                disabled={coverSaving}
                style={{
                  background: "#f1f5f9",
                  color: "#334155",
                  border: "none",
                  borderRadius: "8px",
                  padding: "0.625rem 1.25rem",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: coverSaving ? "not-allowed" : "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCover}
                disabled={coverSaving || !coverFile}
                style={{
                  background: PRIMARY,
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "0.625rem 1.25rem",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: coverSaving || !coverFile ? "not-allowed" : "pointer",
                  opacity: coverSaving || !coverFile ? 0.6 : 1,
                  whiteSpace: "nowrap",
                }}
              >
                {coverSaving ? "Saving..." : "Save Cover"}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeLightboxImg && (
        <ImageLightbox src={activeLightboxImg} onClose={() => setActiveLightboxImg(null)} />
      )}
    </div>
  );
}
