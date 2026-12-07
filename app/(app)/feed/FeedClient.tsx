"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import PostCard from "@/components/feed/PostCard";
import HeroCarousel from "@/components/feed/HeroCarousel";

const PRIMARY = "#4EB1CB";

interface Post {
  id: number;
  type: string;
  content?: string | null;
  imageUrl?: string | null;
  aiCaption?: string | null;
  verseRef?: string | null;
  verseText?: string | null;
  createdAt: string;
  isPinned?: boolean;
  pinnedAt?: string | null;
  isLiked: boolean;
  author: {
    id: number;
    firstName: string;
    lastName: string;
    profilePicture?: string | null;
    username?: string | null;
  };
  _count: { likes: number; comments: number };
  likes?: any[];
  latestComments?: any[];
}

// GCash-style horizontal scrollable shortcuts
const SHORTCUTS: Array<{
  icon: React.ReactNode;
  label: string;
  href: string;
  color: string;
  iconBg: string;
}> = [
  { icon: "✍️", label: "Write", href: "/feed/create", color: "#e0f2fe", iconBg: "#0ea5e9" },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
    label: "Quizzes",
    href: "/quiz/hub?tab=quizzes",
    color: "#ecfeff",
    iconBg: "#0891b2",
  },
  { icon: "📅", label: "Events", href: "/events", color: "#fef3c7", iconBg: "#f59e0b" },
  { icon: "🙏", label: "Ask for Prayer", href: "/feed/create?tab=prayer", color: "#faf5ff", iconBg: "#a855f7" },
  { icon: "🤝", label: "StewardShop", href: "/stewardshop", color: "#f0f9ff", iconBg: PRIMARY },
  { icon: "👥", label: "Directory", href: "/directory", color: "#fce7f3", iconBg: "#ec4899" },
  { icon: "📝", label: "Grace Blog", href: "/grace-blog", color: "#e6fffa", iconBg: "#14b8a6" },
  { icon: "📖", label: "Devo", href: "/devo/new", color: "#e0fdf4", iconBg: "#10b981" },
  { icon: "💡", label: "AI Helper", href: "/ai", color: "#fff7ed", iconBg: "#f97316" },
];

export default function FeedClient() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const targetPostId = searchParams.get("post");
  const [posts, setPosts] = useState<Post[]>([]);
  const postsRef = useRef<Post[]>([]);
  postsRef.current = posts;
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [hasNewPosts, setHasNewPosts] = useState(false);
  const [scrolledDown, setScrolledDown] = useState(false);
  const [pulseQuiz, setPulseQuiz] = useState(false);

  // Subtle daily-reset glow reminder on the Quizzes shortcut (resets each midnight Manila time)
  useEffect(() => {
    try {
      const todayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
      const lastSeen = window.localStorage.getItem("hgf_quiz_shortcut_seen_date");
      if (lastSeen !== todayKey) {
        setPulseQuiz(true);
      }
    } catch {
      setPulseQuiz(true);
    }
  }, []);

  const handleShortcutClick = (label: string) => {
    if (label !== "Quizzes") return;
    try {
      const todayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
      window.localStorage.setItem("hgf_quiz_shortcut_seen_date", todayKey);
    } catch {}
    setPulseQuiz(false);
  };

  const firstName = session?.user?.firstName ?? session?.user?.name?.split(" ")[0] ?? "Friend";

  // Ensure deep-linked target post is loaded even if it is on an older page
  useEffect(() => {
    if (!targetPostId) return;
    const pid = parseInt(targetPostId, 10);
    if (isNaN(pid)) return;

    if (posts.some((p) => p.id === pid)) return;

    let cancelled = false;
    async function fetchDeepLinkedPost() {
      try {
        const res = await fetch(`/api/posts?postId=${pid}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.posts && data.posts.length > 0 && !cancelled) {
          const targetPost = data.posts[0];
          setPosts((prev) => {
            if (prev.some((p) => p.id === pid)) return prev;
            return [targetPost, ...prev];
          });
        }
      } catch (err) {
        console.error("Failed to load deep-linked post:", err);
      }
    }
    fetchDeepLinkedPost();
    return () => {
      cancelled = true;
    };
  }, [targetPostId, posts]);

  const loadPosts = useCallback(async (p = 1) => {
    try {
      if (p === 1) setLoading(true);
      else setLoadingMore(true);

      const res = await fetch(`/api/posts?page=${p}`);
      const data = await res.json();
      if (p === 1) setPosts(data.posts ?? []);
      else setPosts((prev) => [...prev, ...(data.posts ?? [])]);
      setTotalPages(data.totalPages ?? 1);
      setPage(p);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => { loadPosts(1); }, [loadPosts]);

  // Live Sync Pulse: updates comments, reactions, and new posts every 4s without page reload
  useEffect(() => {
    const syncLive = async () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      const current = postsRef.current;
      if (!current.length) return;
      try {
        const ids = current.slice(0, 30).map((p) => p.id).join(",");
        const topPostId = current.reduce((m, p) => (p.id > m ? p.id : m), 0);
        const res = await fetch(`/api/mobile/feed/sync?postIds=${ids}&latestId=${topPostId}`);
        if (!res.ok) return;
        const json = await res.json();
        const payload = json?.data || json;
        if (!payload) return;

        if ((payload.newPostsCount || 0) > 0) {
          if (window.scrollY <= 180) {
            loadPosts(1);
          } else {
            setHasNewPosts(true);
          }
        }

        const updatesList: any[] = Array.isArray(payload.updates) ? payload.updates : [];
        if (!updatesList.length) return;
        const updateMap = new Map<number, any>(updatesList.map((u) => [u.id, u]));

        setPosts((prev) => {
          let changed = false;
          const next = prev.map((p) => {
            const u = updateMap.get(p.id);
            if (!u) return p;
            const prevLatestSig = JSON.stringify(
              (p.latestComments || []).map((c: any) => `${c.id}:${c.likeCount}:${(c.replies || []).length}`)
            );
            const nextLatestSig = JSON.stringify(
              (u.latestComments || []).map((c: any) => `${c.id}:${c.likeCount}:${(c.replies || []).length}`)
            );
            if (
              p._count?.comments === u.commentCount &&
              p._count?.likes === u.likeCount &&
              prevLatestSig === nextLatestSig
            ) {
              return p;
            }
            changed = true;
            return {
              ...p,
              likes: u.likes,
              latestComments: u.latestComments,
              _count: {
                likes: u.likeCount,
                comments: u.commentCount,
              },
            };
          });
          return changed ? next : prev;
        });
      } catch {
        // Silent background sync fallback
      }
    };

    const interval = setInterval(syncLive, 4000);
    const onVis = () => {
      if (document.visibilityState === "visible") syncLive();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [loadPosts]);

  // Handle scroll to show floating pill and auto-refresh when scrolled back to top
  useEffect(() => {
    const handleScroll = () => {
      const isDown = window.scrollY > 180;
      setScrolledDown(isDown);
      // Auto refresh if scrolled back to top and new posts are flagged
      if (!isDown && hasNewPosts && !loading && !loadingMore) {
        loadPosts(1);
        setHasNewPosts(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasNewPosts, loading, loadingMore, loadPosts]);

  useEffect(() => {
    if (loading || page >= totalPages) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingMore) {
          loadPosts(page + 1);
        }
      },
      { threshold: 0.1 }
    );

    const target = document.getElementById("feed-bottom-trigger");
    if (target) observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [loading, loadingMore, page, totalPages, loadPosts]);

  return (
    <div style={{ paddingBottom: "0.5rem" }}>
      {/* Floating pill for new posts */}
      {hasNewPosts && scrolledDown && (
        <button
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
            loadPosts(1);
            setHasNewPosts(false);
          }}
          style={{
            position: "fixed",
            top: "calc(68px + env(safe-area-inset-top, 0px))",
            left: "50%",
            transform: "translateX(-50%)",
            background: PRIMARY,
            color: "white",
            border: "none",
            padding: "0.5rem 1rem",
            borderRadius: "999px",
            fontWeight: 700,
            fontSize: "0.8rem",
            boxShadow: "0 4px 14px rgba(78, 177, 203, 0.45)",
            zIndex: 99,
            display: "flex",
            alignItems: "center",
            gap: "0.35rem",
            cursor: "pointer",
            animation: "slideDown 0.3s ease",
            fontFamily: "inherit",
          }}
        >
          <span>✨ New Posts Available</span>
        </button>
      )}

      {/* CSS animation style */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideDown {
          from { transform: translate(-50%, -20px); opacity: 0; }
          to { transform: translate(-50%, 0); opacity: 1; }
        }
        @keyframes quizTileGlow {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(78, 177, 203, 0.5), 0 2px 8px rgba(8, 145, 178, 0.22);
            transform: scale(1);
          }
          50% {
            box-shadow: 0 0 0 7px rgba(78, 177, 203, 0), 0 4px 14px rgba(8, 145, 178, 0.36);
            transform: scale(1.03);
          }
        }
        @keyframes quizDotPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.25); }
        }
        .hgf-quiz-glow {
          animation: quizTileGlow 2.4s ease-in-out infinite;
        }
        .hgf-quiz-dot {
          animation: quizDotPulse 2.4s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .hgf-quiz-glow, .hgf-quiz-dot { animation: none !important; }
        }
      `}} />

      {/* ── Hero Carousel ── */}
      <HeroCarousel firstName={firstName} />

      {/* ── GCash-style Horizontal Shortcut Scroll ── */}
      <div style={{ background: "white", paddingTop: "0.875rem", paddingBottom: "0.875rem", boxShadow: "0 1px 0 #f1f5f9" }}>
        <div
          style={{
            display: "flex",
            overflowX: "auto",
            gap: "0",
            paddingTop: "6px",
            paddingBottom: "2px",
            paddingLeft: "1rem",
            paddingRight: "1rem",
            scrollbarWidth: "none",
            WebkitOverflowScrolling: "touch" as any,
          }}
        >
          {SHORTCUTS.map((item) => {
            const isQuizGlow = item.label === "Quizzes" && pulseQuiz;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => handleShortcutClick(item.label)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.375rem",
                  textDecoration: "none",
                  minWidth: "68px",
                  flexShrink: 0,
                  padding: "0 0.25rem",
                }}
              >
                {/* Icon circle */}
                <div
                  className={isQuizGlow ? "hgf-quiz-glow" : undefined}
                  style={{
                    position: "relative",
                    width: 52,
                    height: 52,
                    borderRadius: "16px",
                    background: item.color,
                    border: isQuizGlow ? "1.5px solid #4EB1CB" : "1.5px solid transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.375rem",
                  }}
                >
                  {item.icon}
                  {isQuizGlow && (
                    <span
                      className="hgf-quiz-dot"
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        top: -3,
                        right: -3,
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: "#0891b2",
                        border: "2px solid white",
                      }}
                    />
                  )}
                </div>
                <span
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: isQuizGlow ? 700 : 600,
                    color: isQuizGlow ? "#0e7490" : "#475569",
                    textAlign: "center",
                    lineHeight: 1.2,
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── Feed Section ── */}
      <div style={{ padding: "0.875rem 1rem 0" }}>

        {/* Feed header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
          <h3 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#1e293b", margin: 0 }}>
            Community Feed
          </h3>
          <Link
            href="/feed/create"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.25rem",
              fontSize: "0.8rem",
              color: PRIMARY,
              fontWeight: 600,
              textDecoration: "none",
              background: "#e0f7fb",
              padding: "0.3rem 0.75rem",
              borderRadius: "999px",
            }}
          >
            ✍️ Post
          </Link>
        </div>

        {/* Posts */}
        {loading && posts.length === 0 ? (
          [1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                background: "white",
                borderRadius: "16px",
                padding: "1rem",
                marginBottom: "0.75rem",
              }}
            >
              <div style={{ display: "flex", gap: "0.75rem", marginBottom: "0.75rem" }}>
                <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#e2e8f0" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ height: 12, background: "#e2e8f0", borderRadius: 6, marginBottom: 6, width: "40%" }} />
                  <div style={{ height: 10, background: "#f1f5f9", borderRadius: 6, width: "25%" }} />
                </div>
              </div>
              <div style={{ height: 10, background: "#f1f5f9", borderRadius: 6, marginBottom: 6 }} />
              <div style={{ height: 10, background: "#f1f5f9", borderRadius: 6, width: "75%" }} />
            </div>
          ))
        ) : posts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2.5rem 1rem", color: "#94a3b8" }}>
            <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>✝️</div>
            <p style={{ fontSize: "0.9rem", fontWeight: 600, margin: "0 0 0.25rem", color: "#64748b" }}>
              Be the first to share!
            </p>
            <p style={{ fontSize: "0.8rem", margin: "0 0 1rem" }}>
              Share a reflection, devotional, or prayer.
            </p>
            <Link
              href="/feed/create"
              style={{
                display: "inline-block",
                background: PRIMARY,
                color: "white",
                padding: "0.6rem 1.5rem",
                borderRadius: "999px",
                fontSize: "0.875rem",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Share Something ✝️
            </Link>
          </div>
        ) : (
          <>
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onPinChange={() => {
                  loadPosts(1);
                }}
              />
            ))}
            {page < totalPages && (
              <div
                id="feed-bottom-trigger"
                style={{
                  width: "100%",
                  padding: "1.25rem",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  color: PRIMARY,
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  marginBottom: "1rem",
                }}
              >
                {loadingMore ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{
                      border: `2px solid ${PRIMARY}20`,
                      borderTop: `2px solid ${PRIMARY}`,
                      borderRadius: "50%",
                      width: 16,
                      height: 16,
                      animation: "hgf-spin 0.8s linear infinite"
                    }} />
                    <span>Loading more posts...</span>
                  </div>
                ) : (
                  <span>Scroll for more</span>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
