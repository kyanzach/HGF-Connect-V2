"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import CommentDrawer from "./CommentDrawer";
import CleanYoutubePlayer from "@/components/quiz/CleanYoutubePlayer";
import CleanEmbedPlayer from "@/components/feed/CleanEmbedPlayer";
import QuizPlayer from "@/components/quiz/QuizPlayer";
import ConfirmModal from "@/components/ConfirmModal";
import BirthdayCircle from "@/components/feed/BirthdayCircle";
import ImageLightbox from "@/components/ImageLightbox";
import ExpandableCaption from "@/components/feed/ExpandableCaption";

const PRIMARY = "#4EB1CB";

function formatEventLine(line: string): string {
  if (!line.includes("🕒")) return line;
  // Clean any already-doubled "AM PM" / "PM PM" artifacts
  const cleaned = line.replace(/\b(AM|PM)\s+(AM|PM)\b/gi, "$2");
  // Only convert bare 24-hour times (not already followed by AM/PM)
  return cleaned.replace(/\b(\d{1,2}):(\d{2})\b(?!\s*(?:AM|PM))/gi, (_match, hh, mm) => {
    const h = parseInt(hh, 10);
    const ampm = h >= 12 ? "PM" : "AM";
    const displayHours = h % 12 || 12;
    return `${displayHours}:${mm} ${ampm}`;
  });
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function getYoutubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
  return match ? match[1] : null;
}

function getPostBgStyle(bgName: string | null | undefined): React.CSSProperties | undefined {
  if (!bgName) return undefined;
  switch (bgName) {
    case "bg:teal":
      return {
        background: "linear-gradient(135deg, #2d8fa6 0%, #4EB1CB 100%)",
        color: "#ffffff",
      };
    case "bg:red":
      return {
        background: "linear-gradient(135deg, #991b1b 0%, #ef4444 100%)",
        color: "#ffffff",
      };
    case "bg:mountain":
      return {
        background: "linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url('/backgrounds/mountain.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        color: "#ffffff",
      };
    case "bg:ocean":
      return {
        background: "linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url('/backgrounds/ocean.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        color: "#ffffff",
      };
    default:
      return undefined;
  }
}


interface PostCardProps {
  post: {
    id: number;
    type: string;
    content?: string | null;
    imageUrl?: string | null;
    aiCaption?: string | null;
    verseRef?: string | null;
    verseText?: string | null;
    linkUrl?: string | null;
    linkTitle?: string | null;
    linkDesc?: string | null;
    linkImage?: string | null;
    createdAt: Date | string;
    isPinned?: boolean;
    pinnedAt?: Date | string | null;
    author: {
      id: number;
      firstName: string;
      lastName: string;
      profilePicture?: string | null;
      username?: string | null;
    };
    _count?: { likes: number; comments: number };
    isLiked?: boolean;
    likes?: any[];
    latestComments?: any[];
    photos?: { id: number; photoPath: string; sortOrder: number }[];
  };
  onPinChange?: (postId: number, isPinned: boolean) => void;
}

function timeAgo(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString("en-PH", { month: "short", day: "numeric" });
}

const TYPE_LABELS: Record<string, { icon: string; label: string; color: string }> = {
  TEXT:          { icon: "✍️",  label: "Reflection",    color: "#6c757d" },
  DEVO:          { icon: "📖",  label: "Devotional",    color: PRIMARY },
  VERSE_CARD:    { icon: "📜",  label: "Bible Verse",   color: "#805AD5" },
  PRAYER:        { icon: "🙏",  label: "Prayer",        color: "#E67E22" },
  PRAISE:        { icon: "🙌",  label: "Testimony",     color: "#27AE60" },
  EVENT:         { icon: "📅",  label: "Event",         color: "#E74C3C" },
  PROFILE_PHOTO: { icon: "📷",  label: "Profile Photo", color: "#0ea5e9" },
  COVER_PHOTO:   { icon: "🖼️", label: "Cover Photo",   color: "#8b5cf6" },
  QUIZ_ANNOUNCEMENT: { icon: "🧠", label: "Quiz Week",       color: PRIMARY },
  QUIZ_DAILY:        { icon: "🧠", label: "Daily Challenge", color: PRIMARY },
  QUIZ_REWARD:       { icon: "🎁", label: "Quiz Reward",     color: "#f59e0b" },
  BIRTHDAY_MONTHLY:  { icon: "🎂",  label: "Monthly Celebrants", color: "#f59e0b" },
  BIRTHDAY_DAILY:    { icon: "🎉",  label: "Happy Birthday", color: "#f59e0b" },
};

export default function PostCard({ post, onPinChange }: PostCardProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [isPinned, setIsPinned] = useState<boolean>(Boolean(post.isPinned));
  const [pinLoading, setPinLoading] = useState(false);

  // Local editable post state so edits appear immediately without full reload
  const [localContent, setLocalContent] = useState<string | null | undefined>(post.content);
  const [localImageUrl, setLocalImageUrl] = useState<string | null | undefined>(post.imageUrl);
  const [localPhotos, setLocalPhotos] = useState<{ id: number; photoPath: string; sortOrder: number }[]>(
    post.photos ?? []
  );

  useEffect(() => {
    setIsPinned(Boolean(post.isPinned));
  }, [post.isPinned]);

  useEffect(() => {
    setLocalContent(post.content);
  }, [post.content]);

  useEffect(() => {
    setLocalImageUrl(post.imageUrl);
  }, [post.imageUrl]);

  useEffect(() => {
    setLocalPhotos(post.photos ?? []);
  }, [post.photos]);

  // Edit Post modal state
  const [editOpen, setEditOpen] = useState(false);
  const [editContent, setEditContent] = useState("");
  const [editPhotoFile, setEditPhotoFile] = useState<File | null>(null);
  const [editPhotoPreview, setEditPhotoPreview] = useState<string | null>(null);
  const [editRemovePhoto, setEditRemovePhoto] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const editFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editOpen) {
      document.body.classList.add("hgf-modal-open");
      return () => {
        document.body.classList.remove("hgf-modal-open");
      };
    }
  }, [editOpen]);
  const [reactions, setReactions] = useState<any[]>(post.likes ?? []);
  const [commentCount, setCommentCount] = useState(post._count?.comments ?? 0);
  const [latestComments, setLatestComments] = useState<any[]>(post.latestComments ?? []);

  useEffect(() => {
    if (Array.isArray(post.likes)) setReactions(post.likes);
  }, [post.likes]);

  useEffect(() => {
    if (typeof post._count?.comments === "number") {
      setCommentCount(post._count.comments);
    }
  }, [post._count?.comments]);

  useEffect(() => {
    if (Array.isArray(post.latestComments)) {
      setLatestComments(post.latestComments);
    }
  }, [post.latestComments]);
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);
  const [highlightCommentId, setHighlightCommentId] = useState<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [activeLightboxImg, setActiveLightboxImg] = useState<string | null>(null);

  const [activeReactionTab, setActiveReactionTab] = useState<string>("ALL");
  const [showReactions, setShowReactions] = useState(false);
  const [showReactionsModal, setShowReactionsModal] = useState(false);

  const hoverTimer = useRef<NodeJS.Timeout | null>(null);
  const touchTimer = useRef<NodeJS.Timeout | null>(null);
  const touchHappened = useRef(false);

  const myReaction = session ? reactions.find((r: any) => r.memberId === parseInt(session.user.id)) : null;
  const liked = !!myReaction;
  const likedType = myReaction ? myReaction.type : null;
  const likeCount = reactions.length;

  const REACTION_EMOJIS: Record<string, string> = {
    HEART: "❤️",
    PRAY: "🙏",
    HUG: "🤗",
  };

  const [activeQuestion, setActiveQuestion] = useState<any | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [infoModal, setInfoModal] = useState<{
    open: boolean;
    title: string;
    message: string | React.ReactNode;
  }>({ open: false, title: "", message: "" });
  const [celebrantsExpanded, setCelebrantsExpanded] = useState(false);

  function extractYoutubeIdFromThumbnail(url: string | null | undefined): string | null {
    if (!url) return null;
    const match = url.match(/vi\/([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
  }

  async function handlePlayQuiz() {
    if (post.type === "QUIZ_REWARD") {
      router.push("/quiz/hub");
      return;
    }
    if (loadingQuiz) return;
    setLoadingQuiz(true);
    try {
      const res = await fetch("/api/quiz/status");
      if (!res.ok) throw new Error("Failed to load quiz status");
      const data = await res.json();
      
      if (!data.active) {
        setInfoModal({
          open: true,
          title: "No Active Quiz",
          message: "There is no active quiz week at the moment."
        });
        return;
      }

      // Determine day number
      let targetDayNum = 1;
      if (post.type === "QUIZ_DAILY") {
        const match = post.content?.match(/Day (\d+)/);
        if (match) {
          targetDayNum = parseInt(match[1], 10);
        }
      }

      const day = data.days?.find((d: any) => d.dayNumber === targetDayNum);
      if (!day) {
        setInfoModal({
          open: true,
          title: "Challenge Not Found",
          message: `Could not find challenge details for Day ${targetDayNum}.`
        });
        return;
      }

      if (day.status === "locked") {
        setInfoModal({
          open: true,
          title: "Challenge Locked",
          message: "This daily challenge is locked. Check back on the scheduled day!"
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
                <span style={{ fontWeight: 600, color: "#0f172a" }}>Awesome job! You've already conquered this challenge.</span>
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
          </div>
        );

        setInfoModal({
          open: true,
          title: `${day.label} Complete`,
          message: messageContent,
        });
        return;
      }

      // Load specific question details
      const qRes = await fetch(`/api/quiz/question?id=${day.questionId}`);
      if (!qRes.ok) {
        const qErr = await qRes.json().catch(() => ({}));
        if (qErr.error === "Quiz is not active") {
          setInfoModal({
            open: true,
            title: "Quiz Week Completed! 🎉",
            message: "This weekly challenge has already ended. Don't worry! You can check all past quizzes, review correct answers, and view your personal analytics in the Quiz Hub.",
          });
          return;
        }
        throw new Error(qErr.error || "Failed to load question details");
      }
      const qData = await qRes.json();
      setActiveQuestion({
        questionId: day.questionId,
        dayNumber: day.dayNumber,
        type: day.type,
        questionText: qData.questionText,
        options: qData.options,
        hint: qData.hint,
      });

    } catch (err: any) {
      setInfoModal({
        open: true,
        title: "Error",
        message: err?.message || "Could not launch today's challenge. Please try again."
      });
    } finally {
      setLoadingQuiz(false);
    }
  }

  // Deep-link: ?post=ID scrolls this card into view and opens comment drawer if comment specified
  useEffect(() => {
    const targetPostId = searchParams.get("post");
    if (targetPostId && parseInt(targetPostId, 10) === post.id) {
      const targetCommentId = searchParams.get("comment");
      const shouldOpenComments = !!targetCommentId || searchParams.get("comments") === "1";

      // Scroll card into view smoothly
      setTimeout(() => {
        cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);

      if (shouldOpenComments) {
        if (targetCommentId) {
          setHighlightCommentId(parseInt(targetCommentId, 10));
        }
        setCommentsOpen(true);
      } else {
        // Guide the eye to the post itself with a 3-cycle pulse
        setIsPulsing(true);
        setTimeout(() => setIsPulsing(false), 4200);
      }

      // Clean URL without reload
      const url = new URL(window.location.href);
      url.searchParams.delete("post");
      url.searchParams.delete("comment");
      url.searchParams.delete("comments");
      window.history.replaceState({}, "", url.toString());
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Avoid modal obscurity by BottomDock: toggle body class when reactions modal is open
  useEffect(() => {
    if (showReactionsModal) {
      document.body.classList.add("hgf-modal-open");
    } else {
      document.body.classList.remove("hgf-modal-open");
    }
    return () => {
      document.body.classList.remove("hgf-modal-open");
    };
  }, [showReactionsModal]);

  useEffect(() => {
    const poll = async () => {
      try {
        const d = await fetch(`/api/posts/${post.id}/count`).then((r) => r.json());
        setCommentCount(d.commentCount ?? 0);
        const res = await fetch(`/api/posts/${post.id}/reactions`);
        if (res.ok) {
          const list = await res.json();
          setReactions(list);
        }
      } catch { /* silent */ }
    };
    const id = setInterval(poll, 20000);
    return () => clearInterval(id);
  }, [post.id]);

  const isQuizPost = post.type === "QUIZ_ANNOUNCEMENT" || post.type === "QUIZ_DAILY" || post.type === "QUIZ_REWARD";
  const isBirthdayPost = post.type === "BIRTHDAY_MONTHLY" || post.type === "BIRTHDAY_DAILY";
  const isEventPost = post.type === "EVENT";
  const isChurchPost = isBirthdayPost || isEventPost;

  const authorName = isQuizPost 
    ? "HGF Quiz For Christ" 
    : isChurchPost 
    ? "House of Grace Fellowship" 
    : `${post.author.firstName} ${post.author.lastName}`;
  const initials = isQuizPost 
    ? "🧠" 
    : isChurchPost 
    ? "⛪" 
    : `${post.author.firstName[0]}${post.author.lastName[0]}`.toUpperCase();
  const typeInfo = TYPE_LABELS[post.type] ?? TYPE_LABELS.TEXT;
  const profilePic = (isQuizPost || isChurchPost)
    ? null
    : post.author.profilePicture
    ? `/uploads/profile_pictures/${post.author.profilePicture}`
    : null;
  const isOwnPost = session?.user?.id === String(post.author.id);
  const isAdminOrMod = session?.user?.role === "admin" || session?.user?.role === "moderator";
  const canDelete = isOwnPost || isAdminOrMod;
  const canEdit = canDelete && post.type !== "BIRTHDAY_MONTHLY" && post.type !== "BIRTHDAY_DAILY";

  // Parse birthday data if applicable
  let monthlyData: { month: string; celebrants: any[] } | null = null;
  if (post.type === "BIRTHDAY_MONTHLY" && post.content) {
    try {
      monthlyData = JSON.parse(post.content);
      if (monthlyData && Array.isArray(monthlyData.celebrants)) {
        monthlyData.celebrants = [...monthlyData.celebrants].sort((a, b) => (a.birthDay || 0) - (b.birthDay || 0));
      }
    } catch (e) {
      console.error("Failed to parse BIRTHDAY_MONTHLY content", e);
    }
  }

  let dailyData: {
    memberId: number;
    name: string;
    profilePicture: string | null;
    message: string;
    verseRef: string;
    verseText: string;
    birthMonth?: number;
    birthDay?: number;
  } | null = null;
  if (post.type === "BIRTHDAY_DAILY" && post.content) {
    try {
      dailyData = JSON.parse(post.content);
    } catch (e) {
      console.error("Failed to parse BIRTHDAY_DAILY content", e);
    }
  }

  let dailyBirthMonth = dailyData?.birthMonth;
  let dailyBirthDay = dailyData?.birthDay;
  if (post.type === "BIRTHDAY_DAILY" && !dailyBirthMonth && post.createdAt) {
    const postDate = new Date(post.createdAt);
    dailyBirthMonth = postDate.getMonth() + 1;
    dailyBirthDay = postDate.getDate();
  }

  async function handleReactionSelect(type: string) {
    if (!session || loading) return;
    setLoading(true);

    const memberId = parseInt(session.user.id);
    const existing = reactions.find((r: any) => r.memberId === memberId);

    // Optimistic UI update
    let newReactions = [...reactions];
    if (existing) {
      if (existing.type === type) {
        newReactions = newReactions.filter((r: any) => r.memberId !== memberId);
      } else {
        newReactions = newReactions.map((r: any) =>
          r.memberId === memberId ? { ...r, type } : r
        );
      }
    } else {
      newReactions.push({
        memberId,
        type,
        member: {
          id: memberId,
          firstName: (session.user as any).firstName || "",
          lastName: (session.user as any).lastName || "",
          profilePicture: (session.user as any).profilePicture || null,
        }
      });
    }

    const prevReactions = reactions;
    setReactions(newReactions);
    setShowReactions(false);

    try {
      const res = await fetch(`/api/posts/${post.id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      if (!res.ok) {
        setReactions(prevReactions);
      }
    } catch {
      setReactions(prevReactions);
    } finally {
      setLoading(false);
    }
  }

  const toggleLike = () => {
    if (liked) {
      handleReactionSelect(likedType || "HEART");
    } else {
      handleReactionSelect("HEART");
    }
  };

  const handleMouseEnter = () => {
    if (touchHappened.current) return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      setShowReactions(true);
    }, 450);
  };

  const handleMouseLeave = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      setShowReactions(false);
    }, 300);
  };

  const handleTouchStart = () => {
    touchHappened.current = true;
    if (touchTimer.current) clearTimeout(touchTimer.current);
    touchTimer.current = setTimeout(() => {
      setShowReactions(true);
      if (navigator.vibrate) navigator.vibrate(12);
    }, 500);
  };

  const handleTouchEnd = () => {
    if (touchTimer.current) {
      clearTimeout(touchTimer.current);
      touchTimer.current = null;
      if (!showReactions) {
        toggleLike();
      }
    }
  };

  const handleLikeClick = () => {
    if (touchHappened.current) return;
    toggleLike();
  };

  function handleShare() {
    const url = `${window.location.origin}/p/${post.id}`;
    if (navigator.share) {
      const shareText = (post.content ? post.content + "\n" : "") + url;
      navigator.share({ title: `${authorName} on HGF Connect`, text: shareText });
    } else {
      navigator.clipboard.writeText(url).then(() => {
        setInfoModal({
          open: true,
          title: "Link Copied",
          message: "The shareable link has been copied to your clipboard. 📋",
        });
      });
    }
  }

  async function handleDelete() {
    setDeleteConfirmOpen(true);
    setMenuOpen(false);
  }

  function resolveDisplayPhotoSrc(imgUrl?: string | null, photosArr?: { photoPath: string }[]): string | null {
    if (imgUrl && !imgUrl.startsWith("bg:")) {
      if (imgUrl.startsWith("http") || imgUrl.startsWith("/")) return imgUrl;
      if (imgUrl.startsWith("uploads/")) return `/${imgUrl}`;
      return `/uploads/${imgUrl}`;
    }
    if (photosArr && photosArr.length > 0) {
      const p = photosArr[0].photoPath;
      if (p.startsWith("http") || p.startsWith("/")) return p;
      return `/uploads/posts/${p}`;
    }
    return null;
  }

  function handleOpenEdit() {
    setMenuOpen(false);
    setEditContent(localContent ?? "");
    setEditPhotoFile(null);
    setEditPhotoPreview(resolveDisplayPhotoSrc(localImageUrl, localPhotos));
    setEditRemovePhoto(false);
    setEditError("");
    setEditOpen(true);
  }

  function handleEditFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      setEditError("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setEditError("Image must be 10 MB or smaller.");
      return;
    }
    setEditError("");
    setEditPhotoFile(file);
    setEditPhotoPreview(URL.createObjectURL(file));
    setEditRemovePhoto(false);
  }

  async function handleSaveEdit() {
    if (editSaving) return;
    setEditSaving(true);
    setEditError("");
    try {
      let nextImageUrl: string | null | undefined = undefined;
      let clearPhotos = false;

      if (editPhotoFile) {
        const fd = new FormData();
        fd.append("file", editPhotoFile);
        const upRes = await fetch("/api/posts/upload", { method: "POST", body: fd });
        const upData = await upRes.json().catch(() => ({}));
        if (!upRes.ok || !upData.photoPath) {
          throw new Error(upData.error || "Failed to upload photo");
        }
        nextImageUrl = `/uploads/posts/${upData.photoPath}`;
        clearPhotos = true;
      } else if (editRemovePhoto) {
        nextImageUrl = null;
        clearPhotos = true;
      }

      const payload: Record<string, any> = {
        content: editContent,
      };
      if (nextImageUrl !== undefined) {
        payload.imageUrl = nextImageUrl;
      }
      if (clearPhotos) {
        payload.clearPhotos = true;
      }

      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to save changes");
      }

      setLocalContent(data.post?.content ?? editContent);
      if (nextImageUrl !== undefined) {
        setLocalImageUrl(data.post?.imageUrl ?? nextImageUrl);
      }
      if (clearPhotos) {
        setLocalPhotos([]);
      }
      setEditOpen(false);
    } catch (err: any) {
      setEditError(err?.message || "Failed to update post");
    } finally {
      setEditSaving(false);
    }
  }

  async function handleTogglePin() {
    if (pinLoading) return;
    setMenuOpen(false);
    setPinLoading(true);
    const nextPinned = !isPinned;
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPinned: nextPinned }),
      });
      if (res.ok) {
        setIsPinned(nextPinned);
        if (onPinChange) onPinChange(post.id, nextPinned);
      }
    } catch (err) {
      console.error("Failed to toggle pin:", err);
    } finally {
      setPinLoading(false);
    }
  }

  return (
    <>
      <div
        ref={cardRef}
        className={isPulsing ? "hgf-pulse-highlight" : ""}
        style={{
          background: "white",
          borderRadius: "16px",
          marginBottom: "0.75rem",
          overflow: "visible",
          boxShadow: isPulsing ? undefined : isPinned ? "0 2px 10px rgba(14, 116, 144, 0.12)" : "0 1px 4px rgba(0,0,0,0.08)",
          border: isPinned ? "1.5px solid #bae6fd" : "none",
          position: "relative",
          transition: "box-shadow 0.3s ease",
        }}
      >
        {/* Pinned Post Indicator Strip */}
        {isPinned && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 1rem",
              background: "#f0f9ff",
              borderBottom: "1px solid #e0f2fe",
              borderTopLeftRadius: "14px",
              borderTopRightRadius: "14px",
              color: "#0e7490",
              fontSize: "0.74rem",
              fontWeight: 800,
              letterSpacing: "0.02em",
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 17v5" />
              <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
            </svg>
            <span>Pinned Announcement</span>
          </div>
        )}
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", padding: "0.875rem 1rem 0.5rem", gap: "0.625rem" }}>
          {/* Avatar */}
          <button
            onClick={() => { window.location.href = isQuizPost ? "/quiz/hub" : isChurchPost ? "/church" : `/member/${post.author.id}`; }}
            aria-label={isQuizPost ? "View Quiz Brand Hub" : isChurchPost ? "View Church Page" : `View ${authorName}'s profile`}
            style={{ width: 40, height: 40, borderRadius: "50%", overflow: "hidden", flexShrink: 0, border: "none", padding: 0, cursor: "pointer", background: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            {profilePic ? (
              <img src={profilePic} alt={authorName} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            ) : (
              <span style={{ color: "white", fontWeight: 700, fontSize: "0.875rem" }}>{initials}</span>
            )}
          </button>

          <div style={{ flex: 1, minWidth: 0 }}>
            <button onClick={() => { window.location.href = isQuizPost ? "/quiz/hub" : isChurchPost ? "/church" : `/member/${post.author.id}`; }} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left" }}>
              <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "#1e293b" }}>{authorName}</span>
              {post.type === "PROFILE_PHOTO" && (
                <span style={{ fontSize: "0.9rem", color: "#64748b", fontWeight: 400, marginLeft: "0.25rem" }}>
                  updated their profile picture
                </span>
              )}
              {post.type === "COVER_PHOTO" && (
                <span style={{ fontSize: "0.9rem", color: "#64748b", fontWeight: 400, marginLeft: "0.25rem" }}>
                  updated their cover photo
                </span>
              )}
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.7rem", color: "#94a3b8" }}>{timeAgo(post.createdAt)}</span>
              {post.type !== "TEXT" && (
                <>
                  <span style={{ fontSize: "0.6rem", color: "#94a3b8" }}>·</span>
                  <span style={{ fontSize: "0.6875rem", color: typeInfo.color, fontWeight: 600 }}>
                    {typeInfo.icon} {typeInfo.label}
                  </span>
                </>
              )}
              {post.type === "BIRTHDAY_DAILY" && dailyBirthMonth && (
                <>
                  <span style={{ fontSize: "0.6rem", color: "#94a3b8" }}>·</span>
                  <span style={{ fontSize: "0.6875rem", color: "#f59e0b", fontWeight: 700 }}>
                    🎂 {MONTH_NAMES[dailyBirthMonth - 1]} {dailyBirthDay}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Three-dots menu */}
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              style={{ background: "none", border: "none", fontSize: "1.1rem", color: "#94a3b8", cursor: "pointer", padding: "4px 8px", borderRadius: "8px" }}
            >•••</button>
            {menuOpen && (
              <div
                onClick={() => setMenuOpen(false)}
                style={{ position: "fixed", inset: 0, zIndex: 10 }}
              />
            )}
            {menuOpen && (
              <div style={{ position: "absolute", right: 0, top: "calc(100% + 4px)", background: "white", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.15)", minWidth: 160, zIndex: 11, overflow: "hidden" }}>
                <button onClick={() => { setMenuOpen(false); window.location.href = isQuizPost ? "/quiz/hub" : isChurchPost ? "/church" : `/member/${post.author.id}`; }} style={menuItemStyle}>👤 {isQuizPost ? "View Brand Hub" : isChurchPost ? "View Church Page" : "View Profile"}</button>
                <button onClick={() => { setMenuOpen(false); setCommentsOpen(true); }} style={menuItemStyle}>💬 View Comments</button>
                {canEdit && (
                  <button
                    onClick={handleOpenEdit}
                    style={{ ...menuItemStyle, color: "#0f172a", fontWeight: 600 }}
                  >
                    Edit Post
                  </button>
                )}
                {isAdminOrMod && (
                  <button
                    onClick={handleTogglePin}
                    disabled={pinLoading}
                    style={{ ...menuItemStyle, color: "#0e7490", fontWeight: 700 }}
                  >
                    {isPinned ? "Unpin Post" : "Pin to Top"}
                  </button>
                )}
                {canDelete && <button onClick={handleDelete} style={{ ...menuItemStyle, color: "#ef4444" }}>🗑️ Delete Post</button>}
                <button onClick={() => { setMenuOpen(false); handleShare(); }} style={menuItemStyle}>📤 Share Post</button>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        {post.type === "EVENT" && post.content ? (() => {
          // Extract event ID from [event:123] marker
          const eventMatch = post.content.match(/\[event:(\d+)\]/);
          const eventId = eventMatch ? eventMatch[1] : null;
          const rawDisplay = post.content.replace(/\n?\[event:\d+\]/, "").trim();
          const formattedLines = rawDisplay.split("\n").map(formatEventLine);
          const formattedCaption = formattedLines.join("\n").trim();
          const nonEmptyLines = formattedLines.map((l) => l.trim()).filter(Boolean);
          const eventTitle = (nonEmptyLines[0] || "Church Event")
            .replace(/^📅\s*/, "")
            .replace(/^(?:New\s+)?Event:\s*/i, "")
            .trim();
          const eventDateLine = nonEmptyLines.find((l) => l.startsWith("🗓"))?.replace(/^🗓️?\s*/, "").trim() || "";
          const eventHref = eventId ? `/event/${eventId}` : "/events";
          const eventImgSrc = post.imageUrl
            ? (post.imageUrl.startsWith("http") || post.imageUrl.startsWith("/")
                ? post.imageUrl
                : post.imageUrl.startsWith("uploads/")
                ? `/${post.imageUrl}`
                : `/uploads/${post.imageUrl}`)
            : null;

          return (
            <div>
              {/* Separated Caption Above Media (Facebook Standard) */}
              {formattedCaption && (
                <ExpandableCaption
                  text={formattedCaption}
                  maxLines={eventImgSrc ? 4 : 5}
                  boldFirstLine
                />
              )}

              {/* Full Uncropped Event Poster (Landscape & Portrait) */}
              {eventImgSrc && (
                <div style={{ width: "100%", background: "#f8fafc" }}>
                  <img
                    src={eventImgSrc}
                    alt={eventTitle}
                    style={{
                      width: "100%",
                      height: "auto",
                      display: "block",
                      cursor: "zoom-in",
                    }}
                    loading="lazy"
                    onClick={() => setActiveLightboxImg(eventImgSrc)}
                  />
                </div>
              )}

              {/* Clean Facebook-Style Event Footer Bar */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  background: "#f8fafc",
                  borderTop: "1px solid #f1f5f9",
                  borderBottom: "1px solid #f1f5f9",
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontSize: "0.875rem",
                      fontWeight: 700,
                      color: "#0f172a",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {eventTitle}
                  </div>
                  {eventDateLine && (
                    <div
                      style={{
                        fontSize: "0.75rem",
                        color: "#64748b",
                        marginTop: "0.125rem",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {eventDateLine}
                    </div>
                  )}
                </div>
                <a
                  href={eventHref}
                  style={{
                    flexShrink: 0,
                    background: PRIMARY,
                    color: "#ffffff",
                    padding: "0.45rem 0.9rem",
                    borderRadius: "8px",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  View Event
                </a>
              </div>
            </div>
          );
        })() : (
          <>
            {localImageUrl && localImageUrl.startsWith("bg:") ? (
              <div
                style={{
                  margin: "0 0.75rem 0.5rem",
                  borderRadius: "14px",
                  minHeight: "260px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "2rem",
                  boxSizing: "border-box",
                  textAlign: "center",
                  wordBreak: "break-word",
                  ...getPostBgStyle(localImageUrl),
                }}
              >
                <div style={{
                  fontSize: "1.35rem",
                  fontWeight: 800,
                  lineHeight: 1.5,
                  textShadow: "0 1px 4px rgba(0,0,0,0.3)",
                  whiteSpace: "pre-line",
                }}>
                  {localContent}
                </div>
              </div>
            ) : (
              localContent && post.type !== "BIRTHDAY_MONTHLY" && post.type !== "BIRTHDAY_DAILY" && (
                <ExpandableCaption
                  text={localContent}
                  maxLines={
                    isPinned
                      ? 9
                      : (localImageUrl && !localImageUrl.startsWith("bg:")) ||
                        (localPhotos && localPhotos.length > 0) ||
                        post.linkUrl
                        ? 3
                        : 5
                  }
                />
              )
            )}

            {/* Birthday Monthly Layout */}
            {post.type === "BIRTHDAY_MONTHLY" && monthlyData && (
              <div style={{ padding: "0 1rem 0.75rem" }}>
                {/* Words of Celebration & Encouragement */}
                <div style={{
                  fontSize: "0.9375rem",
                  color: "#334155",
                  lineHeight: 1.65,
                  marginBottom: "12px",
                  fontWeight: 500
                }}>
                  🎉 Welcome to the month of <strong>{monthlyData.month}</strong>! As one HGF family, we praise God for the gift of life and celebrate the birthdays of our beloved brothers and sisters born in this special month. May the Lord guide your steps, surround you with His favor, and shower you with His abundant grace in this new season of your lives! 🎂🎈
                </div>

                {/* Encouragement Verse Block */}
                <div style={{
                  background: "linear-gradient(135deg, #2d8fa6 0%, #4EB1CB 100%)",
                  borderRadius: "12px",
                  padding: "1rem",
                  color: "white",
                  margin: "12px 0",
                  boxShadow: "0 2px 8px rgba(78, 177, 203, 0.12)",
                }}>
                  <div style={{ fontSize: "1.25rem", opacity: 0.5, lineHeight: 1, marginBottom: "0.25rem" }}>❝</div>
                  <p style={{ fontSize: "0.85rem", lineHeight: 1.6, margin: "0 0 0.5rem", fontStyle: "italic" }}>
                    &ldquo;For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.&rdquo;
                  </p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ display: "inline-block", background: "rgba(255,255,255,0.2)", padding: "0.2rem 0.625rem", borderRadius: "999px", fontSize: "0.7rem", fontWeight: 600 }}>
                      — Jeremiah 29:11
                    </span>
                  </div>
                </div>

                {/* Rotating Showcase Circle */}
                <BirthdayCircle month={monthlyData.month} celebrants={monthlyData.celebrants} />

                {/* List of Celebrants with Birthdates */}
                <div style={{
                  marginTop: "16px",
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  padding: "1rem",
                  boxSizing: "border-box",
                  position: "relative",
                }}>
                  <h4 style={{ margin: "0 0 10px 0", fontSize: "0.82rem", fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    🎂 {monthlyData.month} Celebrants:
                  </h4>
                  <div style={{
                    position: "relative",
                    overflow: "hidden",
                    paddingBottom: (monthlyData.celebrants.length > 7 && !celebrantsExpanded) ? "20px" : "0",
                  }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "10px" }}>
                      {(celebrantsExpanded ? monthlyData.celebrants : monthlyData.celebrants.slice(0, 10)).map((c: any) => {
                        const initials = c.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);
                        return (
                          <button
                            key={c.id}
                            onClick={() => { window.location.href = `/member/${c.id}`; }}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "10px",
                              background: "white",
                              padding: "8px 12px",
                              borderRadius: "10px",
                              border: "1px solid #f1f5f9",
                              cursor: "pointer",
                              textAlign: "left",
                              boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                              transition: "all 0.15s ease",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = "#4EB1CB";
                              e.currentTarget.style.transform = "translateY(-1px)";
                              e.currentTarget.style.boxShadow = "0 4px 12px rgba(78,177,203,0.1)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = "#f1f5f9";
                              e.currentTarget.style.transform = "none";
                              e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.02)";
                            }}
                          >
                            <div style={{
                              width: "28px",
                              height: "28px",
                              borderRadius: "50%",
                              overflow: "hidden",
                              background: PRIMARY,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              color: "white"
                            }}>
                              {c.profilePicture ? (
                                <img
                                  src={c.profilePicture.startsWith("/") ? c.profilePicture : `/uploads/profile_pictures/${c.profilePicture}`}
                                  alt=""
                                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                />
                              ) : (
                                initials
                              )}
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#1e293b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div>
                              {c.birthDay && (
                                <span style={{ fontSize: "0.7rem", color: "#f59e0b", fontWeight: 700 }}>
                                  {monthlyData.month} {c.birthDay}
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Gradient solid white/grey overlay for View More */}
                    {(monthlyData.celebrants.length > 7 && !celebrantsExpanded) && (
                      <div style={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: "100px",
                        background: "linear-gradient(to bottom, rgba(248, 250, 252, 0) 0%, rgba(248, 250, 252, 0.7) 40%, rgba(248, 250, 252, 1) 90%)",
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "center",
                        paddingBottom: "4px",
                        pointerEvents: "none",
                      }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setCelebrantsExpanded(true);
                          }}
                          style={{
                            background: "white",
                            border: "1px solid #e2e8f0",
                            borderRadius: "999px",
                            padding: "6px 16px",
                            fontSize: "0.75rem",
                            fontWeight: 800,
                            color: "#475569",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                            cursor: "pointer",
                            pointerEvents: "auto",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            fontFamily: "inherit",
                          }}
                        >
                          View More ({monthlyData.celebrants.length - 7} more) ▾
                        </button>
                      </div>
                    )}
                  </div>

                  {celebrantsExpanded && monthlyData.celebrants.length > 7 && (
                    <div style={{ display: "flex", justifyContent: "center", marginTop: "12px" }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setCelebrantsExpanded(false);
                        }}
                        style={{
                          background: "transparent",
                          border: "none",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          color: "#94a3b8",
                          cursor: "pointer",
                          padding: "4px 12px",
                          fontFamily: "inherit",
                        }}
                      >
                        Show Less ▴
                      </button>
                    </div>
                  )}
                </div>

                {/* Closing caption */}
                <div style={{
                  fontSize: "0.875rem",
                  color: "#64748b",
                  lineHeight: 1.5,
                  marginTop: "12px",
                  textAlign: "center",
                  fontStyle: "italic",
                }}>
                  We celebrate you today on behalf of your family here at House of Grace Fellowship! ❤️
                </div>
              </div>
            )}

            {/* Birthday Daily Layout */}
            {post.type === "BIRTHDAY_DAILY" && dailyData && (
              <div style={{ padding: "0 1rem 0.75rem" }}>
                <div style={{
                  background: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
                  border: "1px solid #fde68a",
                  borderRadius: "16px",
                  padding: "1.25rem",
                  boxShadow: "0 4px 12px rgba(245, 158, 11, 0.08)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                }}>
                  <div style={{
                    position: "relative",
                    width: "90px",
                    height: "90px",
                    borderRadius: "50%",
                    background: "white",
                    padding: "4px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    border: "2px solid #f59e0b",
                    marginBottom: "12px",
                    cursor: "pointer",
                  }}
                  onClick={() => { window.location.href = `/member/${dailyData.memberId}`; }}
                  >
                    <div style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "50%",
                      overflow: "hidden",
                      background: PRIMARY,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}>
                      {dailyData.profilePicture ? (
                        <img
                          src={dailyData.profilePicture.startsWith("/") ? dailyData.profilePicture : `/uploads/profile_pictures/${dailyData.profilePicture}`}
                          alt={dailyData.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <span style={{ fontSize: "1.75rem", fontWeight: 800, color: "white" }}>
                          {dailyData.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                        </span>
                      )}
                    </div>
                    <div style={{
                      position: "absolute",
                      bottom: -2,
                      right: -2,
                      background: "#f59e0b",
                      borderRadius: "50%",
                      width: "28px",
                      height: "28px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.1rem",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                      border: "2px solid white",
                    }}>
                      🎉
                    </div>
                  </div>

                  <h3 style={{
                    margin: "0 0 8px 0",
                    fontSize: "1.1rem",
                    fontWeight: 800,
                    color: "#78350f",
                  }}>
                    {dailyData.name}
                  </h3>

                  <p style={{
                    fontSize: "0.875rem",
                    color: "#451a03",
                    lineHeight: 1.6,
                    margin: "0 0 16px 0",
                    whiteSpace: "pre-line",
                  }}>
                    {dailyData.message}
                  </p>

                  {dailyData.verseText && (
                    <div style={{
                      background: "white",
                      borderLeft: "4px solid #f59e0b",
                      borderRadius: "8px",
                      padding: "12px 14px",
                      width: "100%",
                      boxSizing: "border-box",
                      textAlign: "left",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                    }}>
                      <div style={{
                        fontSize: "1.2rem",
                        color: "#f59e0b",
                        lineHeight: 1,
                        fontWeight: 700,
                        marginBottom: 2
                      }}>
                        ❝
                      </div>
                      <p style={{
                        fontSize: "0.85rem",
                        lineHeight: 1.5,
                        margin: "0 0 6px 0",
                        fontStyle: "italic",
                        color: "#78350f",
                      }}>
                        {dailyData.verseText}
                      </p>
                      <div style={{
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        color: "#b45309",
                        textAlign: "right",
                      }}>
                        — {dailyData.verseRef}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Image or Video Player */}
            {post.type === "QUIZ_ANNOUNCEMENT" ? (() => {
              const youtubeVideoId = extractYoutubeIdFromThumbnail(localImageUrl);
              if (youtubeVideoId) {
                return (
                  <div style={{ margin: "0.25rem 0" }}>
                    <CleanYoutubePlayer videoId={youtubeVideoId} />
                  </div>
                );
              }
              return localImageUrl && !localImageUrl.startsWith("bg:") ? (() => {
                const src = localImageUrl.startsWith("http") || localImageUrl.startsWith("/") ? localImageUrl : `/uploads/${localImageUrl}`;
                return (
                  <div style={{ width: "100%", background: "#f8fafc" }}>
                    <img
                      src={src}
                      alt="Post image"
                      style={{ width: "100%", height: "auto", display: "block", cursor: "zoom-in" }}
                      loading="lazy"
                      onClick={() => setActiveLightboxImg(src)}
                    />
                  </div>
                );
              })() : null;
            })() : (
              <>
                {localImageUrl && !localImageUrl.startsWith("bg:") && (() => {
                  const src = localImageUrl.startsWith("http") || localImageUrl.startsWith("/")
                    ? localImageUrl
                    : localImageUrl.startsWith("uploads/")
                    ? `/${localImageUrl}`
                    : `/uploads/${localImageUrl}`;
                  return (
                    <div style={{ width: "100%", background: "#f8fafc" }}>
                      <img
                        src={src}
                        alt="Post image"
                        style={{ width: "100%", height: "auto", display: "block", cursor: "zoom-in" }}
                        loading="lazy"
                        onClick={() => setActiveLightboxImg(src)}
                      />
                    </div>
                  );
                })()}

                {localPhotos && localPhotos.length === 1 && (() => {
                  const photo = localPhotos[0];
                  const src = photo.photoPath.startsWith("http") || photo.photoPath.startsWith("/")
                    ? photo.photoPath
                    : `/uploads/posts/${photo.photoPath}`;
                  return (
                    <div style={{ width: "100%", background: "#f8fafc" }}>
                      <img
                        src={src}
                        alt="Post photo"
                        style={{ width: "100%", height: "auto", display: "block", cursor: "zoom-in" }}
                        loading="lazy"
                        onClick={() => setActiveLightboxImg(src)}
                      />
                    </div>
                  );
                })()}

                {localPhotos && localPhotos.length > 1 && (
                  <div style={{ margin: "0.25rem 0", width: "100%" }}>
                    <div
                      className="no-scrollbar"
                      style={{
                        display: "flex",
                        gap: "0.5rem",
                        overflowX: "auto",
                        padding: "0 1rem 0.25rem",
                        WebkitOverflowScrolling: "touch",
                        scrollbarWidth: "none",
                      }}
                    >
                      {localPhotos.map((photo, i) => {
                        const src = photo.photoPath.startsWith("http") || photo.photoPath.startsWith("/")
                          ? photo.photoPath
                          : `/uploads/posts/${photo.photoPath}`;
                        return (
                          <div
                            key={photo.id || i}
                            style={{
                              flexShrink: 0,
                              width: "260px",
                              height: "220px",
                              borderRadius: "12px",
                              overflow: "hidden",
                              border: "1px solid #f1f5f9",
                              position: "relative",
                              background: "#f8fafc",
                            }}
                          >
                            <img
                              src={src}
                              alt={`Post photo ${i + 1}`}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                display: "block",
                                cursor: "zoom-in",
                              }}
                              loading="lazy"
                              onClick={() => setActiveLightboxImg(src)}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {post.linkUrl && (() => {
                  const ytId = getYoutubeId(post.linkUrl);
                  if (ytId) {
                    return (
                      <div style={{ margin: "0.25rem 0" }}>
                        <CleanYoutubePlayer videoId={ytId} />
                      </div>
                    );
                  }
                  const isFb = /facebook\.com|fb\.watch/i.test(post.linkUrl);
                  if (isFb) {
                    return (
                      <div style={{ margin: "0.25rem 0" }}>
                        <CleanEmbedPlayer url={post.linkUrl} type="facebook" />
                      </div>
                    );
                  }
                  const isIg = /instagram\.com/i.test(post.linkUrl);
                  if (isIg) {
                    return (
                      <div style={{ margin: "0.25rem 0" }}>
                        <CleanEmbedPlayer url={post.linkUrl} type="instagram" />
                      </div>
                    );
                  }

                  // Standard OG link preview card
                  return (
                    <div style={{ margin: "0.5rem 1rem 0.75rem" }}>
                      <a
                        href={post.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          textDecoration: "none",
                          display: "block",
                          background: "#f8fafc",
                          border: "1px solid #e2e8f0",
                          borderRadius: "12px",
                          overflow: "hidden",
                        }}
                      >
                        {post.linkImage && (
                          <img
                            src={post.linkImage}
                            alt={post.linkTitle || "Link preview"}
                            style={{ width: "100%", height: "140px", objectFit: "cover" }}
                          />
                        )}
                        <div style={{ padding: "0.75rem" }}>
                          <h4 style={{ margin: "0 0 0.25rem", fontSize: "0.85rem", fontWeight: 700, color: "#1e293b" }}>
                            {post.linkTitle || "Visit Link"}
                          </h4>
                          {post.linkDesc && (
                            <p style={{ margin: "0 0 0.5rem", fontSize: "0.75rem", color: "#64748b", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as any, overflow: "hidden", lineHeight: 1.4 }}>
                              {post.linkDesc}
                            </p>
                          )}
                          <span style={{ fontSize: "0.7rem", color: PRIMARY, fontWeight: 600 }}>
                            🔗 {new URL(post.linkUrl).hostname}
                          </span>
                        </div>
                      </a>
                    </div>
                  );
                })()}
              </>
            )}

            {/* Quiz CTA Buttons */}
            {post.type === "QUIZ_ANNOUNCEMENT" && (
              <div style={{ padding: "0 1rem 0.75rem", marginTop: "0.5rem" }}>
                <button
                  onClick={handlePlayQuiz}
                  disabled={loadingQuiz}
                  style={{
                    width: "100%",
                    background: `linear-gradient(135deg, ${PRIMARY} 0%, #38a89d 100%)`,
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    padding: "12px 20px",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    cursor: loadingQuiz ? "not-allowed" : "pointer",
                    boxShadow: `0 4px 15px ${PRIMARY}30`,
                    opacity: loadingQuiz ? 0.7 : 1,
                  }}
                >
                  {loadingQuiz ? "⏳ Loading challenge..." : "🧠 Start This Week's Quiz →"}
                </button>
              </div>
            )}

            {post.type === "QUIZ_DAILY" && (
              <div style={{ padding: "0 1rem 0.75rem", marginTop: "0.5rem" }}>
                <button
                  onClick={handlePlayQuiz}
                  disabled={loadingQuiz}
                  style={{
                    width: "100%",
                    background: `linear-gradient(135deg, ${PRIMARY} 0%, #38a89d 100%)`,
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    padding: "12px 20px",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    cursor: loadingQuiz ? "not-allowed" : "pointer",
                    boxShadow: `0 4px 15px ${PRIMARY}30`,
                    opacity: loadingQuiz ? 0.7 : 1,
                  }}
                >
                  {loadingQuiz ? "⏳ Loading challenge..." : "🎮 Play Today's Challenge →"}
                </button>
              </div>
            )}

            {post.type === "QUIZ_REWARD" && (
              <div style={{ padding: "0 1rem 0.75rem", marginTop: "0.5rem" }}>
                <button
                  onClick={handlePlayQuiz}
                  disabled={loadingQuiz}
                  style={{
                    width: "100%",
                    background: `linear-gradient(135deg, ${PRIMARY} 0%, #38a89d 100%)`,
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    padding: "12px 20px",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    cursor: loadingQuiz ? "not-allowed" : "pointer",
                    boxShadow: `0 4px 15px ${PRIMARY}30`,
                    opacity: loadingQuiz ? 0.7 : 1,
                  }}
                >
                  {loadingQuiz ? "Loading..." : "Play Quiz for Christ →"}
                </button>
              </div>
            )}
          </>
        )}

        {/* AI Caption */}
        {post.aiCaption && post.type === "DEVO" && (
          <div style={{ margin: "0 1rem 0.5rem", background: "#f0f9ff", borderLeft: `3px solid ${PRIMARY}`, padding: "0.625rem 0.75rem", borderRadius: "0 8px 8px 0", fontSize: "0.875rem", color: "#334155", fontStyle: "italic" }}>
            {post.aiCaption}
          </div>
        )}

        {/* Verse card */}
        {post.verseText && (
          <div style={{ margin: "0.25rem 1rem 0.5rem", background: "linear-gradient(135deg, #2d8fa6 0%, #4EB1CB 100%)", borderRadius: "12px", padding: "1rem", color: "white" }}>
            <div style={{ fontSize: "1.25rem", opacity: 0.5, lineHeight: 1, marginBottom: "0.25rem" }}>❝</div>
            <p style={{ fontSize: "0.9rem", lineHeight: 1.7, margin: "0 0 0.5rem", fontStyle: "italic" }}>&ldquo;{post.verseText}&rdquo;</p>
            {post.verseRef && (
              <span style={{ display: "inline-block", background: "rgba(255,255,255,0.2)", padding: "0.2rem 0.625rem", borderRadius: "999px", fontSize: "0.75rem", fontWeight: 600 }}>
                — {post.verseRef}
              </span>
            )}
          </div>
        )}

        {/* Reactions Summary row + Inline Expandable Reactions Panel (Zero Bottom Slider) */}
        {likeCount > 0 && (() => {
          const distinctTypes = Array.from(new Set(reactions.map((r: any) => r.type || "HEART")));
          return (
            <div style={{ padding: "0.25rem 1rem 0.5rem" }}>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <div 
                  onClick={() => setShowReactionsModal((prev) => !prev)}
                  style={{ 
                    display: "inline-flex", 
                    alignItems: "center", 
                    gap: "6px", 
                    padding: "4px 10px",
                    borderRadius: "999px",
                    background: showReactionsModal ? `${PRIMARY}18` : "#f8fafc",
                    border: `1px solid ${showReactionsModal ? PRIMARY : "#e2e8f0"}`,
                    cursor: "pointer",
                    userSelect: "none",
                    transition: "all 0.15s ease"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center" }}>
                    {distinctTypes.map((type: any, i) => (
                      <div 
                        key={type} 
                        style={{
                          width: "18px",
                          height: "18px",
                          borderRadius: "50%",
                          background: "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.8rem",
                          marginLeft: i > 0 ? "-5px" : "0",
                          zIndex: 3 - i,
                        }}
                      >
                        {REACTION_EMOJIS[type] || "❤️"}
                      </div>
                    ))}
                  </div>
                  <span style={{ fontSize: "0.78rem", color: showReactionsModal ? PRIMARY : "#475569", fontWeight: 700 }}>
                    {likeCount}
                  </span>
                </div>
              </div>

              {showReactionsModal && (
                <div
                  style={{
                    marginTop: "8px",
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "14px",
                    padding: "10px 12px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px", gap: "6px", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                      {["ALL", "HEART", "PRAY", "HUG"].map((tab) => {
                        const count = tab === "ALL" ? reactions.length : reactions.filter(r => r.type === tab).length;
                        if (count === 0 && tab !== "ALL") return null;
                        const isActive = activeReactionTab === tab;
                        const label = tab === "ALL" ? "All" : REACTION_EMOJIS[tab];
                        return (
                          <button
                            key={tab}
                            onClick={() => setActiveReactionTab(tab)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              background: isActive ? PRIMARY : "#ffffff",
                              border: `1px solid ${isActive ? PRIMARY : "#e2e8f0"}`,
                              borderRadius: "999px",
                              padding: "4px 10px",
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              color: isActive ? "#ffffff" : "#64748b",
                              cursor: "pointer",
                              whiteSpace: "nowrap"
                            }}
                          >
                            <span>{label}</span>
                            <span>{count}</span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      onClick={() => setShowReactionsModal(false)}
                      style={{
                        background: "#e2e8f0",
                        border: "none",
                        borderRadius: "50%",
                        width: 22,
                        height: 22,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        color: "#64748b",
                      }}
                    >
                      ✕
                    </button>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {reactions
                      .filter(r => activeReactionTab === "ALL" || r.type === activeReactionTab)
                      .map((r: any) => {
                        const initials = `${r.member?.firstName?.[0] ?? ""}${r.member?.lastName?.[0] ?? ""}`.toUpperCase();
                        const fullName = `${r.member?.firstName ?? ""} ${r.member?.lastName ?? ""}`.trim();
                        return (
                          <div
                            key={r.memberId}
                            onClick={() => {
                              window.location.href = `/member/${r.memberId}`;
                            }}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "7px",
                              background: "#ffffff",
                              border: "1px solid #e2e8f0",
                              borderRadius: "999px",
                              padding: "4px 10px 4px 5px",
                              cursor: "pointer",
                            }}
                          >
                            <div style={{ width: 24, height: 24, borderRadius: "50%", background: `${PRIMARY}20`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                              {r.member?.profilePicture ? (
                                <img src={`/uploads/profile_pictures/${r.member.profilePicture}`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                              ) : (
                                <span style={{ color: PRIMARY, fontSize: "0.65rem", fontWeight: 800 }}>
                                  {initials}
                                </span>
                              )}
                              <div style={{ position: "absolute", bottom: -2, right: -2, background: "white", borderRadius: "50%", width: 13, height: 13, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.55rem", boxShadow: "0 1px 2px rgba(0,0,0,0.15)" }}>
                                {REACTION_EMOJIS[r.type] || "❤️"}
                              </div>
                            </div>
                            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0f172a" }}>
                              {fullName}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Actions */}
        <div style={{ display: "flex", borderTop: "1px solid #f1f5f9", padding: "0.1rem 0" }}>
          {post.type === "PRAYER" && post.aiCaption && (
            <button
              onClick={() => {
                router.push(`/prayer?pray=${post.aiCaption}`);
              }}
              style={{
                ...actionBtnStyle,
                color: "#7c3aed",
                fontWeight: 800,
                background: "#f5f3ff",
                borderRadius: "8px",
                margin: "4px 2px",
              }}
            >
              🙏 Pray Now
            </button>
          )}

          <div style={{ position: "relative", display: "flex", flex: 1, userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}>
            {showReactions && (
              <div
                onMouseEnter={() => {
                  if (hoverTimer.current) clearTimeout(hoverTimer.current);
                }}
                onMouseLeave={handleMouseLeave}
                style={{
                  position: "absolute",
                  bottom: "100%",
                  left: "12px",
                  background: "rgba(255, 255, 255, 0.95)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  borderRadius: "24px",
                  padding: "4px 8px",
                  display: "flex",
                  gap: "10px",
                  boxShadow: "0 10px 25px rgba(0, 0, 0, 0.15)",
                  border: "1px solid rgba(0, 0, 0, 0.05)",
                  zIndex: 2000,
                  transform: "translateY(-4px)",
                  animation: "popReactions 0.2s cubic-bezier(0.18, 0.89, 0.32, 1.28) forwards",
                  userSelect: "none",
                  WebkitUserSelect: "none",
                  WebkitTouchCallout: "none",
                }}
              >
                {Object.entries(REACTION_EMOJIS).map(([key, emoji]) => (
                  <button
                    key={key}
                    onClick={() => handleReactionSelect(key)}
                    style={{
                      background: "none",
                      border: "none",
                      fontSize: "1.45rem",
                      cursor: "pointer",
                      padding: "4px",
                      transition: "transform 0.1s ease",
                      borderRadius: "50%",
                      userSelect: "none",
                      WebkitUserSelect: "none",
                      WebkitTouchCallout: "none",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "scale(1.35)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "scale(1)";
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={handleLikeClick}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              style={{
                ...actionBtnStyle,
                color: likedType === "HEART" ? "#ef4444" : likedType === "PRAY" ? "#7c3aed" : likedType === "HUG" ? "#f59e0b" : "#64748b",
                fontWeight: liked ? 800 : 400,
                width: "100%",
                userSelect: "none",
                WebkitUserSelect: "none",
                WebkitTouchCallout: "none",
              }}
            >
              {likedType === "HEART" ? "❤️" : likedType === "PRAY" ? "🙏" : likedType === "HUG" ? "🤗" : "🤍"}
            </button>
          </div>

          <button onClick={() => setCommentsOpen((prev) => !prev)} style={{ ...actionBtnStyle, color: commentsOpen ? PRIMARY : "#64748b", fontWeight: commentsOpen ? 700 : 400 }}>
            💬 {commentCount > 0 && commentCount}
          </button>
          <button onClick={handleShare} style={actionBtnStyle}>
            📤 Share
          </button>
        </div>

        {/* Auto-Visible Latest Comments Preview (Facebook/Instagram Style — Updates Live) */}
        {!commentsOpen && latestComments.length > 0 && (
          <div style={{ padding: "0.65rem 1rem 0.75rem", borderTop: "1px solid #f1f5f9" }}>
            {commentCount >
              latestComments.reduce(
                (s: number, c: any) => s + 1 + (Array.isArray(c.replies) ? c.replies.length : 0),
                0
              ) && (
              <button
                onClick={() => setCommentsOpen(true)}
                style={{
                  background: "none",
                  border: "none",
                  padding: "0 0 0.45rem 0",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                View all {commentCount} comments
              </button>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              {latestComments.map((c: any) => {
                const cName = `${c.author?.firstName || ""} ${c.author?.lastName || ""}`.trim() || "Member";
                const cInit = `${c.author?.firstName?.[0] || "M"}${c.author?.lastName?.[0] || ""}`.toUpperCase();
                const cPic = c.author?.profilePicture
                  ? c.author.profilePicture.startsWith("http") || c.author.profilePicture.startsWith("/")
                    ? c.author.profilePicture
                    : `/uploads/profile_pictures/${c.author.profilePicture}`
                  : null;
                return (
                  <div key={c.id} style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem" }}>
                    <a
                      href={c.author?.id ? `/member/${c.author.id}` : "#"}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        overflow: "hidden",
                        flexShrink: 0,
                        background: "rgba(78,177,203,0.16)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        textDecoration: "none",
                      }}
                    >
                      {cPic ? (
                        <img src={cPic} alt={cName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <span style={{ fontSize: 11, fontWeight: 800, color: PRIMARY }}>{cInit}</span>
                      )}
                    </a>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        onClick={() => setCommentsOpen(true)}
                        style={{
                          display: "inline-block",
                          background: "#F0F2F5",
                          borderRadius: 16,
                          padding: "0.42rem 0.8rem",
                          maxWidth: "100%",
                          cursor: "pointer",
                        }}
                      >
                        <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#0f172a" }}>{cName}</div>
                        <div style={{ fontSize: "0.85rem", color: "#1e293b", lineHeight: 1.38, wordBreak: "break-word" }}>
                          {c.content}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "0.75rem", paddingLeft: "0.5rem", marginTop: "0.18rem", fontSize: "0.72rem", color: "#64748b" }}>
                        <span>{timeAgo(c.createdAt)}</span>
                        <button
                          onClick={() => setCommentsOpen(true)}
                          style={{ background: "none", border: "none", padding: 0, fontSize: "0.72rem", fontWeight: 700, color: "#64748b", cursor: "pointer" }}
                        >
                          Like
                        </button>
                        <button
                          onClick={() => setCommentsOpen(true)}
                          style={{ background: "none", border: "none", padding: 0, fontSize: "0.72rem", fontWeight: 700, color: "#64748b", cursor: "pointer" }}
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Inline Facebook/Instagram Threaded Comments */}
        <CommentDrawer
          postId={post.id}
          postAuthorId={post.author.id}
          isOpen={commentsOpen}
          highlightCommentId={highlightCommentId}
          onClose={() => {
            setCommentsOpen(false);
            setHighlightCommentId(null);
          }}
          onCommentCountChange={(delta) => setCommentCount((c) => c + delta)}
        />
      </div>

      {/* Active Quiz Player */}
      {activeQuestion && (
        <QuizPlayer
          question={activeQuestion}
          onComplete={() => {
            setActiveQuestion(null);
            window.location.reload();
          }}
          onClose={() => setActiveQuestion(null)}
        />
      )}

      {/* Info Alert Modal */}
      <ConfirmModal
        open={infoModal.open}
        title={infoModal.title}
        message={infoModal.message}
        confirmLabel="Close"
        confirmColor={PRIMARY}
        cancelLabel={null} // Single-button style
        onConfirm={() => setInfoModal({ open: false, title: "", message: "" })}
        onCancel={() => setInfoModal({ open: false, title: "", message: "" })}
      />

      {/* Edit Post Modal */}
      {editOpen && (
        <div
          onClick={() => {
            if (!editSaving) setEditOpen(false);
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
              maxHeight: "88vh",
              overflowY: "auto",
              padding: "20px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.22)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#0f172a" }}>
                Edit Post
              </h3>
              <button
                type="button"
                onClick={() => {
                  if (!editSaving) setEditOpen(false);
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

            {/* Caption */}
            <div style={{ marginBottom: "14px" }}>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#64748b", marginBottom: "6px" }}>
                Caption
              </label>
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={7}
                placeholder="Write your caption..."
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  padding: "10px 12px",
                  fontSize: "0.9rem",
                  color: "#0f172a",
                  fontFamily: "inherit",
                  lineHeight: 1.5,
                  resize: "vertical",
                  outline: "none",
                }}
              />
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", marginTop: "4px" }}>
                Supports **bold**, *italic*, and - bullet lines.
              </div>
            </div>

            {/* Attached Photo */}
            <div style={{ marginBottom: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>
                  Attached Photo
                </label>
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    ref={editFileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleEditFileSelect}
                    style={{ display: "none" }}
                  />
                  <button
                    type="button"
                    onClick={() => editFileInputRef.current?.click()}
                    disabled={editSaving}
                    style={{
                      background: "#ecfeff",
                      color: "#0e7490",
                      border: "1px solid #bae6fd",
                      borderRadius: "8px",
                      padding: "6px 12px",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {editPhotoPreview ? "Replace Photo" : "Add Photo"}
                  </button>
                  {editPhotoPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditPhotoFile(null);
                        setEditPhotoPreview(null);
                        setEditRemovePhoto(true);
                        if (editFileInputRef.current) editFileInputRef.current.value = "";
                      }}
                      disabled={editSaving}
                      style={{
                        background: "#fef2f2",
                        color: "#dc2626",
                        border: "1px solid #fecaca",
                        borderRadius: "8px",
                        padding: "6px 12px",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {editPhotoPreview ? (
                <div
                  style={{
                    borderRadius: "12px",
                    overflow: "hidden",
                    border: "1px solid #e2e8f0",
                    background: "#f8fafc",
                  }}
                >
                  <img
                    src={editPhotoPreview}
                    alt="Post preview"
                    style={{ width: "100%", height: "auto", display: "block" }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    borderRadius: "12px",
                    border: "1px dashed #cbd5e1",
                    padding: "16px",
                    textAlign: "center",
                    fontSize: "0.8rem",
                    color: "#94a3b8",
                  }}
                >
                  No photo attached.
                </div>
              )}
            </div>

            {editError && (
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
                {editError}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", paddingTop: "6px" }}>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                disabled={editSaving}
                style={{
                  background: "#f1f5f9",
                  color: "#334155",
                  border: "none",
                  borderRadius: "8px",
                  padding: "0.625rem 1.25rem",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: editSaving ? "not-allowed" : "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={editSaving}
                style={{
                  background: PRIMARY,
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "0.625rem 1.25rem",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: editSaving ? "not-allowed" : "pointer",
                  opacity: editSaving ? 0.7 : 1,
                  whiteSpace: "nowrap",
                }}
              >
                {editSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={deleteConfirmOpen}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={async () => {
          setDeleteConfirmOpen(false);
          await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
          window.location.reload();
        }}
        onCancel={() => setDeleteConfirmOpen(false)}
      />

      {/* Zoomable Image Lightbox */}
      {activeLightboxImg && (
        <ImageLightbox
          src={activeLightboxImg}
          onClose={() => setActiveLightboxImg(null)}
        />
      )}

      <style>{`
        @keyframes popReactions {
          0% { opacity: 0; transform: translateY(8px) scale(0.9); }
          100% { opacity: 1; transform: translateY(-4px) scale(1); }
        }
      `}</style>
    </>
  );
}

const actionBtnStyle: React.CSSProperties = {
  flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
  gap: "0.25rem", padding: "0.625rem 0.25rem", background: "none", border: "none",
  cursor: "pointer", fontSize: "0.82rem", color: "#64748b", transition: "color 0.15s",
  whiteSpace: "nowrap",
};

const menuItemStyle: React.CSSProperties = {
  display: "block", width: "100%", textAlign: "left",
  padding: "0.75rem 1rem", background: "none", border: "none",
  cursor: "pointer", fontSize: "0.875rem", color: "#334155",
};
