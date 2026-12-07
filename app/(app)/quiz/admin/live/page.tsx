"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const PRIMARY = "#4EB1CB";

interface LivePresence {
  memberId: number;
  firstName: string;
  lastName: string;
  profilePicture: string | null;
  ageGroup: string | null;
  activity: "browsing_hub" | "viewing_quiz" | "answering";
  quizId: number | null;
  quizTitle: string | null;
  sermonDate: string | null;
  dayNumber: number | null;
  questionType: string | null;
  sessionStartedAt: number;
  lastSeenAt: number;
}

interface RecentFeedItem {
  id: number;
  member: {
    id: number;
    firstName: string;
    lastName: string;
    profilePicture: string | null;
    ageGroup?: string | null;
  } | null;
  quizId: number;
  quizTitle: string;
  sermonDate: string | null;
  dayNumber: number | null;
  questionTypeLabel: string;
  questionPreview: string;
  isCorrect: boolean;
  score: number;
  submittedAt: string;
}

interface LiveAnalyticsPayload {
  serverTime: string;
  liveNow: LivePresence[];
  kpis: {
    onlineNow: number;
    answeringNow: number;
    activeLast15m: number;
    submissionsToday: number;
    uniquePlayersToday: number;
    accuracyToday: number;
    totalParticipantsAllTime: number;
    totalSubmissionsAllTime: number;
    overallAccuracy: number;
  };
  recentFeed: RecentFeedItem[];
  topMoversToday: Array<{
    member: { id: number; firstName: string; lastName: string; profilePicture: string | null };
    pointsToday: number;
    answeredToday: number;
    lastSubmittedAt: string;
  }>;
  hourlyActivity: Array<{ hour: number; total: number; correct: number }>;
  sermonHotspots: Array<{
    quizId: number;
    title: string;
    sermonDate: string;
    submissions: number;
    uniquePlayers: number;
    accuracy: number;
  }>;
  challengeTypeStats: Array<{
    type: string;
    label: string;
    total: number;
    correct: number;
    accuracy: number;
  }>;
}

function fmtManilaDateTime(isoOrMs: string | number): string {
  const d = new Date(isoOrMs);
  return d.toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function fmtManilaTime(isoOrMs: string | number): string {
  const d = new Date(isoOrMs);
  return d.toLocaleTimeString("en-PH", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function fmtDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ${mins % 60}m`;
  }
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

function fmtRelative(isoOrMs: string | number, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(isoOrMs).getTime()) / 1000));
  if (diffSec < 10) return "just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

export default function QuizAdminLiveAnalyticsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [data, setData] = useState<LiveAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [refreshing, setRefreshing] = useState(false);

  const isSuperAdmin = session?.user?.role === "admin";

  const fetchAnalytics = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch("/api/quiz/admin/live-analytics", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error || "Access denied");
        setLoading(false);
        return;
      }
      setData(json);
      setError("");
    } catch {
      setError("Network error loading live analytics.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated" && isSuperAdmin) {
      fetchAnalytics(false);
    } else if (status !== "loading") {
      setLoading(false);
    }
  }, [status, isSuperAdmin, fetchAnalytics]);

  // Live 5s polling
  useEffect(() => {
    if (!autoRefresh || !isSuperAdmin) return;
    const id = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetchAnalytics(true);
      }
    }, 5000);
    return () => window.clearInterval(id);
  }, [autoRefresh, isSuperAdmin, fetchAnalytics]);

  // 1s clock tick for live session durations
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (status === "loading" || loading) {
    return (
      <div style={{ padding: "32px 20px", maxWidth: "1100px", margin: "0 auto", color: "#64748b", fontSize: "0.9rem" }}>
        Loading Super Admin Live Quiz Analytics...
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <div style={{ padding: "48px 20px", maxWidth: "520px", margin: "0 auto", textAlign: "center" }}>
        <div style={{ background: "#ffffff", borderRadius: "16px", padding: "28px", border: "1px solid #e2e8f0" }}>
          <h1 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>
            Super Admin Access Only
          </h1>
          <p style={{ fontSize: "0.86rem", color: "#64748b", margin: "0 0 18px", lineHeight: 1.5 }}>
            Live Quiz Analytics is restricted strictly to Super Admin accounts.
          </p>
          <button
            type="button"
            onClick={() => router.push("/quiz/admin")}
            style={{
              background: PRIMARY,
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              padding: "10px 18px",
              fontSize: "0.85rem",
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Back to Quiz Admin
          </button>
        </div>
      </div>
    );
  }

  const maxHourly = Math.max(1, ...(data?.hourlyActivity.map((h) => h.total) || [1]));

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh", padding: "18px 16px 100px" }}>
      <div style={{ maxWidth: "1140px", margin: "0 auto" }}>
        {/* Header Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "18px",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
              <button
                type="button"
                onClick={() => router.push("/quiz/admin")}
                style={{
                  background: "#ffffff",
                  color: "#334155",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  padding: "5px 10px",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                ← Quiz Admin
              </button>
              <span
                style={{
                  background: "#0f172a",
                  color: "#fde68a",
                  fontSize: "0.7rem",
                  fontWeight: 800,
                  padding: "3px 9px",
                  borderRadius: "999px",
                  whiteSpace: "nowrap",
                }}
              >
                SUPER ADMIN ONLY
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  background: autoRefresh ? "#dcfce7" : "#f1f5f9",
                  color: autoRefresh ? "#15803d" : "#64748b",
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  padding: "3px 10px",
                  borderRadius: "999px",
                  whiteSpace: "nowrap",
                }}
              >
                <span
                  style={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "50%",
                    background: autoRefresh ? "#16a34a" : "#94a3b8",
                  }}
                />
                {autoRefresh ? "Live · 5s Auto-Sync" : "Paused"}
              </span>
            </div>
            <h1 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
              Quiz for Christ — Live Analytics Radar
            </h1>
            <p style={{ fontSize: "0.82rem", color: "#64748b", margin: "2px 0 0" }}>
              Real-time online players, active sermon questions, session timers, and live submission feed.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              style={{
                background: autoRefresh ? "#ecfeff" : "#ffffff",
                color: autoRefresh ? "#0e7490" : "#334155",
                border: autoRefresh ? `1px solid ${PRIMARY}` : "1px solid #cbd5e1",
                borderRadius: "9px",
                padding: "8px 13px",
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {autoRefresh ? "Pause Live" : "Resume Live"}
            </button>
            <button
              type="button"
              onClick={() => fetchAnalytics(false)}
              disabled={refreshing}
              style={{
                background: PRIMARY,
                color: "#ffffff",
                border: "none",
                borderRadius: "9px",
                padding: "8px 14px",
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: refreshing ? "not-allowed" : "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {refreshing ? "Syncing..." : "Refresh Now"}
            </button>
          </div>
        </div>

        {error && (
          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", borderRadius: "12px", padding: "12px 16px", marginBottom: "16px", fontSize: "0.85rem" }}>
            {error}
          </div>
        )}

        {data && (
          <>
            {/* 6 Live KPI Cards */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))",
                gap: "12px",
                marginBottom: "18px",
              }}
            >
              {[
                { label: "Live Online Now", value: data.kpis.onlineNow, sub: "In Quiz Hub or Quiz", color: "#15803d", bg: "#f0fdf4", border: "#bbf7d0" },
                { label: "Actively Answering", value: data.kpis.answeringNow, sub: "Inside a question now", color: "#0e7490", bg: "#ecfeff", border: "#bae6fd" },
                { label: "Active Last 15m", value: data.kpis.activeLast15m, sub: "Submitted recently", color: "#0369a1", bg: "#f0f9ff", border: "#bae6fd" },
                { label: "Answers Today", value: data.kpis.submissionsToday, sub: `${data.kpis.uniquePlayersToday} unique players`, color: "#0f172a", bg: "#ffffff", border: "#e2e8f0" },
                { label: "Today's Accuracy", value: `${data.kpis.accuracyToday}%`, sub: `All-time: ${data.kpis.overallAccuracy}%`, color: "#b45309", bg: "#fffbeb", border: "#fde68a" },
                { label: "All-Time Total", value: data.kpis.totalSubmissionsAllTime, sub: `${data.kpis.totalParticipantsAllTime} total members`, color: "#334155", bg: "#ffffff", border: "#e2e8f0" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  style={{
                    background: kpi.bg,
                    border: `1px solid ${kpi.border}`,
                    borderRadius: "14px",
                    padding: "14px 16px",
                  }}
                >
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748b", marginBottom: "4px" }}>
                    {kpi.label}
                  </div>
                  <div style={{ fontSize: "1.6rem", fontWeight: 800, color: kpi.color, lineHeight: 1.15 }}>
                    {kpi.value}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "4px" }}>{kpi.sub}</div>
                </div>
              ))}
            </div>

            {/* Currently Live Online & Answering Panel */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: "16px",
                border: "1.5px solid #bae6fd",
                padding: "16px 18px",
                marginBottom: "18px",
                boxShadow: "0 2px 10px rgba(14, 116, 144, 0.06)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginBottom: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: data.liveNow.length > 0 ? "#16a34a" : "#cbd5e1" }} />
                  <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Currently Live Online ({data.liveNow.length})
                  </h2>
                </div>
                <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                  Updated {fmtManilaTime(data.serverTime)}
                </span>
              </div>

              {data.liveNow.length === 0 ? (
                <div style={{ padding: "18px", textAlign: "center", background: "#f8fafc", borderRadius: "12px", color: "#64748b", fontSize: "0.84rem" }}>
                  No members are actively inside Quiz for Christ right this second. Anyone opening `/quiz/hub` or answering a quiz appears here within seconds.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {data.liveNow.map((p) => {
                    const isAnswering = p.activity === "answering";
                    const isViewing = p.activity === "viewing_quiz";
                    return (
                      <div
                        key={p.memberId}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "12px",
                          flexWrap: "wrap",
                          padding: "12px 14px",
                          borderRadius: "12px",
                          background: isAnswering ? "#f0fdf4" : "#f8fafc",
                          border: isAnswering ? "1px solid #86efac" : "1px solid #e2e8f0",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: "220px" }}>
                          <div
                            style={{
                              width: "38px",
                              height: "38px",
                              borderRadius: "50%",
                              background: PRIMARY,
                              overflow: "hidden",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            {p.profilePicture ? (
                              <img src={`/uploads/profile_pictures/${p.profilePicture}`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            ) : (
                              <span style={{ color: "#ffffff", fontSize: "0.8rem", fontWeight: 800 }}>
                                {`${p.firstName[0] || ""}${p.lastName[0] || ""}`.toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div>
                            <div style={{ fontSize: "0.9rem", fontWeight: 800, color: "#0f172a" }}>
                              {p.firstName} {p.lastName}
                              {p.ageGroup && (
                                <span style={{ marginLeft: "6px", fontSize: "0.7rem", fontWeight: 700, color: "#64748b" }}>
                                  · {p.ageGroup}
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: "0.76rem", color: "#475569", marginTop: "2px" }}>
                              {p.quizTitle ? (
                                <>
                                  <strong>{p.quizTitle.split(/ — | - /)[0]}</strong>
                                  {p.sermonDate && (
                                    <span style={{ color: "#64748b" }}>
                                      {" "}({new Date(p.sermonDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })})
                                    </span>
                                  )}
                                  {p.dayNumber ? ` · Quiz Item #${p.dayNumber}` : ""}
                                  {p.questionType ? ` (${p.questionType})` : ""}
                                </>
                              ) : (
                                "Exploring Quiz Hub"
                              )}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                          <span
                            style={{
                              background: isAnswering ? "#16a34a" : isViewing ? "#0e7490" : "#64748b",
                              color: "#ffffff",
                              fontSize: "0.72rem",
                              fontWeight: 800,
                              padding: "4px 10px",
                              borderRadius: "999px",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {isAnswering
                              ? `Answering Item #${p.dayNumber || "?"}`
                              : isViewing
                                ? "Viewing Quiz"
                                : "Browsing Hub"}
                          </span>

                          <div style={{ textAlign: "right", fontSize: "0.74rem", color: "#475569" }}>
                            <div>
                              Session: <strong>{fmtDuration(nowMs - p.sessionStartedAt)}</strong>
                            </div>
                            <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                              Started {fmtManilaTime(p.sessionStartedAt)} · Seen {fmtRelative(p.lastSeenAt, nowMs)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2-Column Main Grid: Live Submission Stream + Right Side Widgets */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "16px", marginBottom: "18px" }}>
              {/* Live Submission Stream */}
              <div style={{ background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0", padding: "16px 18px" }}>
                <h2 style={{ fontSize: "0.96rem", fontWeight: 800, color: "#0f172a", margin: "0 0 4px" }}>
                  Live Submission Stream
                </h2>
                <p style={{ fontSize: "0.76rem", color: "#64748b", margin: "0 0 12px" }}>
                  Latest 40 answers submitted with sermon, item #, result, and exact Manila time.
                </p>

                <div style={{ maxHeight: "480px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {data.recentFeed.length === 0 ? (
                    <p style={{ fontSize: "0.84rem", color: "#94a3b8" }}>No submissions yet.</p>
                  ) : (
                    data.recentFeed.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          padding: "10px 12px",
                          borderRadius: "12px",
                          background: "#f8fafc",
                          border: "1px solid #f1f5f9",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                          <strong style={{ fontSize: "0.86rem", color: "#0f172a" }}>
                            {item.member ? `${item.member.firstName} ${item.member.lastName}` : "Member"}
                          </strong>
                          <span
                            style={{
                              fontSize: "0.7rem",
                              fontWeight: 800,
                              padding: "2px 8px",
                              borderRadius: "999px",
                              background: item.isCorrect ? "#dcfce7" : "#fee2e2",
                              color: item.isCorrect ? "#15803d" : "#b91c1c",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {item.isCorrect ? "Correct (+1)" : "Incorrect"}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "#334155", marginTop: "3px" }}>
                          <strong>{item.quizTitle.split(/ — | - /)[0]}</strong>
                          {item.dayNumber ? ` · Item #${item.dayNumber}` : ""}
                          {` · ${item.questionTypeLabel}`}
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "#64748b", marginTop: "4px" }}>
                          <span>{fmtManilaDateTime(item.submittedAt)}</span>
                          <span>{fmtRelative(item.submittedAt, nowMs)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Right Column: Today's Top Movers + Hourly Activity */}
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {/* Today's Top Movers */}
                <div style={{ background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0", padding: "16px 18px" }}>
                  <h2 style={{ fontSize: "0.96rem", fontWeight: 800, color: "#0f172a", margin: "0 0 10px" }}>
                    Today&apos;s Top Movers
                  </h2>
                  {data.topMoversToday.length === 0 ? (
                    <p style={{ fontSize: "0.82rem", color: "#94a3b8", margin: 0 }}>
                      No quiz points earned today yet.
                    </p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {data.topMoversToday.map((m, idx) => (
                        <div
                          key={m.member.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "8px 10px",
                            borderRadius: "10px",
                            background: "#f8fafc",
                          }}
                        >
                          <div>
                            <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#0f172a" }}>
                              #{idx + 1} {m.member.firstName} {m.member.lastName}
                            </div>
                            <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                              {m.answeredToday} answered today · Last {fmtRelative(m.lastSubmittedAt, nowMs)}
                            </div>
                          </div>
                          <span style={{ fontSize: "0.88rem", fontWeight: 800, color: "#0e7490", whiteSpace: "nowrap" }}>
                            +{m.pointsToday} pts
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Today's Hourly Activity Chart */}
                <div style={{ background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0", padding: "16px 18px" }}>
                  <h2 style={{ fontSize: "0.96rem", fontWeight: 800, color: "#0f172a", margin: "0 0 4px" }}>
                    Today&apos;s Hourly Activity (Manila Time)
                  </h2>
                  <p style={{ fontSize: "0.74rem", color: "#64748b", margin: "0 0 12px" }}>
                    Peak engagement hours across the day.
                  </p>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: "110px", paddingTop: "8px" }}>
                    {data.hourlyActivity.map((h) => {
                      const pct = Math.round((h.total / maxHourly) * 100);
                      return (
                        <div
                          key={h.hour}
                          title={`${h.hour}:00 — ${h.total} answers (${h.correct} correct)`}
                          style={{
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            height: "100%",
                            justifyContent: "flex-end",
                          }}
                        >
                          <div
                            style={{
                              width: "100%",
                              height: h.total > 0 ? `${Math.max(8, pct)}%` : "3px",
                              borderRadius: "4px 4px 0 0",
                              background: h.total > 0 ? PRIMARY : "#e2e8f0",
                            }}
                          />
                          {h.hour % 4 === 0 && (
                            <span style={{ fontSize: "0.62rem", color: "#94a3b8", marginTop: "4px" }}>
                              {h.hour}h
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom 2-Column Grid: Sermon Hotspots + Challenge Type Accuracy */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "16px" }}>
              <div style={{ background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0", padding: "16px 18px" }}>
                <h2 style={{ fontSize: "0.96rem", fontWeight: 800, color: "#0f172a", margin: "0 0 10px" }}>
                  Most Played Sermons (Last 7 Days)
                </h2>
                {data.sermonHotspots.length === 0 ? (
                  <p style={{ fontSize: "0.82rem", color: "#94a3b8", margin: 0 }}>No recent sermon activity.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {data.sermonHotspots.map((s) => (
                      <div
                        key={s.quizId}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "10px",
                          padding: "8px 10px",
                          borderRadius: "10px",
                          background: "#f8fafc",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {s.title.split(/ — | - /)[0]}
                          </div>
                          <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                            {s.uniquePlayers} players · {s.submissions} answers
                          </div>
                        </div>
                        <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#15803d", whiteSpace: "nowrap" }}>
                          {s.accuracy}% acc
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0", padding: "16px 18px" }}>
                <h2 style={{ fontSize: "0.96rem", fontWeight: 800, color: "#0f172a", margin: "0 0 10px" }}>
                  Challenge Type Accuracy (Last 7 Days)
                </h2>
                {data.challengeTypeStats.length === 0 ? (
                  <p style={{ fontSize: "0.82rem", color: "#94a3b8", margin: 0 }}>No recent challenge data.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {data.challengeTypeStats.map((t) => (
                      <div key={t.type}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "4px" }}>
                          <strong style={{ color: "#1e293b" }}>{t.label}</strong>
                          <span style={{ color: "#475569", fontWeight: 700 }}>
                            {t.correct}/{t.total} ({t.accuracy}%)
                          </span>
                        </div>
                        <div style={{ height: "8px", background: "#f1f5f9", borderRadius: "999px", overflow: "hidden" }}>
                          <div
                            style={{
                              width: `${t.accuracy}%`,
                              height: "100%",
                              borderRadius: "999px",
                              background: t.accuracy >= 75 ? "#16a34a" : t.accuracy >= 50 ? PRIMARY : "#f59e0b",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
