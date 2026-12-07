"use client";

/**
 * Quiz for Christ — Admin/Pastor Dashboard
 *
 * Sections:
 * 1. Create New Quiz Week (YouTube URL or manual text + AI generation)
 * 2. Preview & Edit generated quiz inline
 * 3. Manage active/past quizzes with rewards
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { isQuizWeekExpired } from "@/lib/quiz-helpers";
import ParticipantAnalyticsDrawer from "@/components/quiz/ParticipantAnalyticsDrawer";
import { SERMON_CC_BOOKMARKLET } from "@/lib/ytBookmarklet";

const QUIZ_TYPE_LABELS: Record<string, { label: string; difficulty: string; emoji: string }> = {
  MULTIPLE_CHOICE:    { label: "Balloon Pop",       difficulty: "Easy",        emoji: "🎈" },
  TREE_OF_LIFE:       { label: "Tree of Wisdom",    difficulty: "Medium",      emoji: "🌳" },
  FILL_IN_BLANKS:     { label: "Fill the Blanks",   difficulty: "Medium-Easy", emoji: "✏️" },
  SHORT_ANSWER:       { label: "In Your Own Words", difficulty: "Medium",      emoji: "📝" },
  SCRIPTURE_ORDERING: { label: "Verse Builder",     difficulty: "Medium-Hard", emoji: "🧩" },
  TRUE_FALSE_EXPLAIN: { label: "Defend Your Faith", difficulty: "Hard",        emoji: "⚖️" },
};

const DAY_ORDER = ["MULTIPLE_CHOICE", "TREE_OF_LIFE", "MULTIPLE_CHOICE", "TREE_OF_LIFE", "TRUE_FALSE_EXPLAIN", "SHORT_ANSWER", "SHORT_ANSWER"];

interface GeneratedQuestion {
  dayNumber: number;
  questionType: string;
  questionText: string;
  correctAnswer: string;
  options: any;
  hint: string;
  explanation: string;
}

export default function QuizAdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // ── Form state ──
  const [title, setTitle] = useState("");
  const [sermonDate, setSermonDate] = useState("");
  const [sermonText, setSermonText] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [linkedEvent, setLinkedEvent] = useState<any | null>(null);
  const [loadingEvent, setLoadingEvent] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [genFootnote, setGenFootnote] = useState("");

  // ── Participant Analytics Drawer state ──
  const [analyticsDrawer, setAnalyticsDrawer] = useState<{
    open: boolean;
    quizId: number | null;
    quizTitle: string;
  }>({
    open: false,
    quizId: null,
    quizTitle: "",
  });

  // ── Archive in-app notification toggle ──
  const [notifyArchiveMembers, setNotifyArchiveMembers] = useState(true);

  // ── Internal Admin Leaderboard state ──
  const [leaderboardOpen, setLeaderboardOpen] = useState(true);
  const [leaderboardTab, setLeaderboardTab] = useState<"allTime" | "weekly">("allTime");
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [allTimeLeaders, setAllTimeLeaders] = useState<
    Array<{
      member: { id: number; firstName: string; lastName: string; profilePicture: string | null };
      score: number;
      answered?: number;
      accuracy?: number;
    }>
  >([]);
  const [weeklyLeaders, setWeeklyLeaders] = useState<
    Array<{
      member: { id: number; firstName: string; lastName: string; profilePicture: string | null };
      score: number;
      answered?: number;
    }>
  >([]);
  const [activeQuizTitle, setActiveQuizTitle] = useState<string | null>(null);

  const loadAdminLeaderboard = useCallback(async () => {
    setLoadingLeaderboard(true);
    try {
      const res = await fetch("/api/quiz/leaderboard");
      if (res.ok) {
        const data = await res.json();
        setAllTimeLeaders(data.allTime || []);
        setWeeklyLeaders(data.weekly || []);
        setActiveQuizTitle(data.activeQuizTitle || null);
      }
    } catch (err) {
      console.error("Failed to load internal leaderboard:", err);
    } finally {
      setLoadingLeaderboard(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      loadAdminLeaderboard();
    }
  }, [status, loadAdminLeaderboard]);

  // Searchable select dropdown state
  const [allEvents, setAllEvents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoadingEvent(true);
    // Fetch latest Sunday for initial default selection
    fetch("/api/quiz/admin/latest-sunday")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.id) {
          setLinkedEvent(data);
          const d = new Date(data.eventDate);
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, "0");
          const dd = String(d.getDate()).padStart(2, "0");
          setSermonDate(`${yyyy}-${mm}-${dd}`);
        } else {
          setLinkedEvent(null);
          setSermonDate("");
        }
      })
      .catch(() => {
        setLinkedEvent(null);
        setSermonDate("");
      })
      .finally(() => setLoadingEvent(false));

    // Fetch all events for the dropdown list
    fetch("/api/quiz/admin/events")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAllEvents(data);
        }
      })
      .catch((err) => console.error("Failed to load events list", err));
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isPastSermon = sermonDate ? isQuizWeekExpired(sermonDate) : false;

  function handleDateChange(newDate: string) {
    setSermonDate(newDate);
    if (newDate) {
      const match = allEvents.find((ev) => {
        const evD = new Date(ev.eventDate).toISOString().split("T")[0];
        return evD === newDate;
      });
      if (match) {
        setLinkedEvent(match);
      } else {
        setLinkedEvent(null);
      }
    } else {
      setLinkedEvent(null);
    }
  }

  function selectEvent(event: any) {
    setLinkedEvent(event);
    if (event) {
      const d = new Date(event.eventDate);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      setSermonDate(`${yyyy}-${mm}-${dd}`);
    } else {
      setSermonDate("");
    }
    setDropdownOpen(false);
    setSearchQuery("");
  }

  // ── Alert state ──
  const [alertModal, setAlertModal] = useState<{
    open: boolean;
    title: string;
    message: string;
    type: "success" | "error" | "info";
  }>({
    open: false,
    title: "",
    message: "",
    type: "info",
  });

  function showAlert(title: string, message: string, type: "success" | "error" | "info" = "info") {
    setAlertModal({ open: true, title, message, type });
  }

  // ── Generation state ──
  const [generating, setGenerating] = useState(false);
  const [generatedCaption, setGeneratedCaption] = useState("");
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestion[]>([]);
  const [transcriptSource, setTranscriptSource] = useState<string | null>(null);
  const [genError, setGenError] = useState("");

  // ── YouTube Transcript state ──
  const [fetchingTranscript, setFetchingTranscript] = useState(false);
  const [transcriptMeta, setTranscriptMeta] = useState<{
    wordCount: number;
    charCount: number;
    segmentCount: number;
    language: string;
    title?: string;
  } | null>(null);
  const [transcriptError, setTranscriptError] = useState("");

  // ── Saved quiz state ──
  const [savedQuizId, setSavedQuizId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // ── Existing quizzes ──
  const [existingQuizzes, setExistingQuizzes] = useState<any[]>([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);

  // ── Inline YouTube Replay editor for existing quizzes ──
  const [editingVideoQuizId, setEditingVideoQuizId] = useState<number | null>(null);
  const [videoUrlDraft, setVideoUrlDraft] = useState<string>("");
  const [savingVideo, setSavingVideo] = useState<boolean>(false);

  // ── Quiz Access Mode (Drip & 1-Quiz Lock vs Open Access) ──
  const [dripEnabled, setDripEnabled] = useState<boolean>(false);
  const [loadingSettings, setLoadingSettings] = useState<boolean>(true);
  const [savingDripToggle, setSavingDripToggle] = useState<boolean>(false);

  // ── Rewards ──
  const [rewards, setRewards] = useState<any[]>([]);
  const [selectedQuizForRewards, setSelectedQuizForRewards] = useState<number | null>(null);
  const [loadingRewardsId, setLoadingRewardsId] = useState<number | null>(null);

  // ── Reward Announcement Form State ──
  const [rewardTier, setRewardTier] = useState<string>("PERFECT");
  const [rewardTitle, setRewardTitle] = useState<string>("");
  const [rewardDescription, setRewardDescription] = useState<string>("");
  const [rewardImageUrl, setRewardImageUrl] = useState<string>("");
  const [uploadingRewardImage, setUploadingRewardImage] = useState<boolean>(false);
  const [announcingReward, setAnnouncingReward] = useState<boolean>(false);
  const rewardFileInputRef = useRef<HTMLInputElement | null>(null);

  const activeQuiz = existingQuizzes.find((q) => q.status === "published");
  const hasExistingReward = !!(activeQuiz?.rewardItems?.some(
    (item: any) => item.rewardTier === rewardTier
  ));

  // Effect to automatically fill/clear the reward form based on selection
  useEffect(() => {
    if (activeQuiz) {
      const existingReward = activeQuiz.rewardItems?.find(
        (item: any) => item.rewardTier === rewardTier
      );
      if (existingReward) {
        setRewardTitle(existingReward.title);
        setRewardDescription(existingReward.description || "");
        setRewardImageUrl(existingReward.imageUrl || "");
      } else {
        setRewardTitle("");
        setRewardDescription("");
        setRewardImageUrl("");
      }
    }
  }, [rewardTier, activeQuiz]);

  async function handleRewardImageUpload(file: File) {
    setUploadingRewardImage(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/quiz/rewards/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.photoPath) {
        setRewardImageUrl(data.photoPath);
      } else {
        showAlert("Error", data.error || "Upload failed", "error");
      }
    } catch {
      showAlert("Error", "Network error during upload", "error");
    } finally {
      setUploadingRewardImage(false);
    }
  }

  async function handleAnnounceReward() {
    if (!rewardTitle.trim()) {
      showAlert("Error", "Please enter a reward title", "error");
      return;
    }
    setAnnouncingReward(true);
    try {
      const res = await fetch("/api/quiz/rewards/announce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rewardTier,
          title: rewardTitle,
          description: rewardDescription,
          imageUrl: rewardImageUrl || null,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showAlert(
          "Success",
          hasExistingReward
            ? "🎁 Reward updated successfully and community feed post updated!"
            : "🎁 Reward announced successfully and posted to the feed!",
          "success"
        );
        setRewardTitle("");
        setRewardDescription("");
        setRewardImageUrl("");
        loadQuizzes();
      } else {
        showAlert("Error", data.error || "Failed to announce reward", "error");
      }
    } catch (err: any) {
      showAlert("Error", "Network error: " + err.message, "error");
    } finally {
      setAnnouncingReward(false);
    }
  }

  // ── Load existing quizzes ──
  const loadQuizzes = useCallback(async () => {
    try {
      const res = await fetch("/api/quiz/admin/list");
      if (res.ok) {
        const data = await res.json();
        setExistingQuizzes(data);
      }
    } catch {} finally {
      setLoadingQuizzes(false);
    }
  }, []);

  useEffect(() => {
    loadQuizzes();
    fetch("/api/quiz/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.dripEnabled === "boolean") {
          setDripEnabled(data.dripEnabled);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingSettings(false));
  }, [loadQuizzes]);

  async function handleToggleDripMode() {
    const nextValue = !dripEnabled;
    setSavingDripToggle(true);
    try {
      const res = await fetch("/api/quiz/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dripEnabled: nextValue }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update access mode");
      setDripEnabled(Boolean(data.dripEnabled));
      showAlert(
        "Quiz Access Updated",
        data.dripEnabled
          ? "Classic Drip & 1-Quiz-at-a-Time Mode enabled. Questions unlock daily and past quizzes use a 7-day pass."
          : "Open Access Mode enabled! All quizzes and all 7 items are unlocked simultaneously.",
        "success"
      );
    } catch (err: any) {
      showAlert("Error", err.message || "Failed to save setting", "error");
    } finally {
      setSavingDripToggle(false);
    }
  }

  const [backfilling, setBackfilling] = useState(false);

  async function handleSaveQuizVideo(quizId: number) {
    setSavingVideo(true);
    try {
      const res = await fetch("/api/quiz/admin/update-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId, youtubeUrl: videoUrlDraft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update YouTube replay");
      showAlert(
        "Success",
        videoUrlDraft.trim()
          ? "YouTube replay linked to this quiz! Members can now watch it right inside the quiz."
          : "YouTube replay removed from this quiz.",
        "success"
      );
      setEditingVideoQuizId(null);
      setVideoUrlDraft("");
      loadQuizzes();
    } catch (err: any) {
      showAlert("Error", err.message || "Failed to save YouTube URL", "error");
    } finally {
      setSavingVideo(false);
    }
  }
  async function handleBackfill() {
    setBackfilling(true);
    try {
      const res = await fetch("/api/quiz/admin/backfill", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to backfill");
      showAlert("Success", `✅ Backfilled successfully! Created posts and notified members.`, "success");
      loadQuizzes();
    } catch (err: any) {
      showAlert("Error", "Backfill failed: " + err.message, "error");
    } finally {
      setBackfilling(false);
    }
  }

  // ── Fetch YouTube CC Transcript ──
  async function handleFetchTranscript() {
    if (!youtubeUrl || !youtubeUrl.trim()) {
      setTranscriptError("Please enter a YouTube sermon video URL first.");
      return;
    }
    setFetchingTranscript(true);
    setTranscriptError("");
    try {
      const res = await fetch("/api/quiz/admin/fetch-transcript", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: youtubeUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch closed captions");

      setSermonText(data.transcript);
      setTranscriptMeta({
        wordCount: data.wordCount,
        charCount: data.charCount,
        segmentCount: data.segmentCount,
        language: data.language,
        title: data.title,
      });
      if (!title.trim() && data.title) {
        setTitle(data.title);
      }
      showAlert(
        "Transcript Extracted!",
        `✅ Successfully fetched ${data.wordCount.toLocaleString()} words of ${data.language} closed captions directly from YouTube! The sermon notes have been populated below.`,
        "success"
      );
    } catch (err: any) {
      setTranscriptError(err.message || "Failed to fetch captions");
    } finally {
      setFetchingTranscript(false);
    }
  }

  // ── Paste from Clipboard ──
  async function handlePasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text || !text.trim()) {
        showAlert("Clipboard Empty", "Your clipboard does not contain any text. Please copy your sermon notes or captions first.", "info");
        return;
      }
      setSermonText(text.trim());
      const words = text.trim().split(/\s+/).filter(Boolean).length;
      showAlert("Pasted Successfully!", `📋 Pasted ${words.toLocaleString()} words directly from your clipboard into Sermon Notes!`, "success");
    } catch {
      showAlert("Clipboard Access", "Please click into the Sermon Notes box and press Cmd+V (Mac) or Ctrl+V (Windows) to paste.", "info");
    }
  }

  // ── Generate quiz via AI ──
  async function handleGenerate() {
    if (!sermonDate) {
      setGenError("Please select or enter the Sunday sermon date first.");
      return;
    }

    const slides = linkedEvent?.presentationSlides;
    const hasSlides = slides
      ? (Array.isArray(slides)
          ? slides.length > 0
          : JSON.parse(JSON.stringify(slides)).length > 0)
      : false;
    const hasYoutube = !!youtubeUrl?.trim();
    const hasText = !!sermonText?.trim();

    if (!hasSlides && !hasText && !hasYoutube) {
      setGenError("Please paste sermon notes, provide a YouTube URL with captions/CC, or select an event with slides.");
      return;
    }

    setGenerating(true);
    setGenError("");
    setGenProgress(5);
    setGenFootnote(
      !hasText && hasYoutube
        ? "Phase 1: Fetching closed captions directly from YouTube video..."
        : "Initiating smart switching AI pipeline..."
    );

    let currentProgress = 5;
    const progressTimer = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 5) + 3;
      if (currentProgress > 95) currentProgress = 95;
      setGenProgress(currentProgress);

      if (currentProgress < 25) {
        setGenFootnote(
          !hasText && hasYoutube
            ? "Phase 1: Extracted YouTube CC! Analyzing sermon beats and translating Bisaya/Tagalog..."
            : "Phase 1: Analyzing sermon notes & filtering Tagalog/Bisaya filler words..."
        );
      } else if (currentProgress < 50) {
        setGenFootnote("Phase 1: Translating sermon context into English for cost efficiency...");
      } else if (currentProgress < 75) {
        setGenFootnote("Phase 2: Generating 7-day progressive quiz challenges (increasing difficulty)...");
      } else if (currentProgress < 90) {
        setGenFootnote("Phase 2: Formatting answers, multiple choice options, and hint guidelines...");
      } else {
        setGenFootnote("Phase 2: Finalizing pastoral explanations for the congregation...");
      }
    }, 900);

    try {
      const res = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sermonText,
          sermonDate,
          eventId: linkedEvent?.id || null,
          youtubeUrl: youtubeUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      clearInterval(progressTimer);
      setGenProgress(100);
      setGenFootnote("Quiz generated successfully!");

      setTitle(data.title || "");
      setGeneratedCaption(data.announcementCaption);
      setGeneratedQuestions(data.questions);
      setTranscriptSource(data.transcriptSource);

      if (data.sourceText && !sermonText?.trim()) {
        setSermonText(data.sourceText);
        setTranscriptMeta({
          wordCount: data.sourceText.split(/\s+/).filter(Boolean).length,
          charCount: data.sourceText.length,
          segmentCount: 0,
          language: "English (YouTube CC)",
        });
      }

      setTimeout(() => {
        setGenProgress(0);
        setGenFootnote("");
      }, 2000);
    } catch (err: any) {
      clearInterval(progressTimer);
      setGenProgress(0);
      setGenFootnote("");
      setGenError(err?.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  // ── Save as draft ──
  async function handleSave() {
    if (!sermonDate) {
      showAlert("Error", "Please select or enter a Sunday sermon date.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/quiz/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: savedQuizId,
          title,
          sermonDate,
          youtubeUrl: youtubeUrl || null,
          transcriptText: sermonText || null,
          announcementCaption: generatedCaption,
          questions: generatedQuestions,
          eventId: linkedEvent?.id || null,
          archiveMode: isPastSermon,
          notifyArchiveMembers: isPastSermon ? notifyArchiveMembers : false,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSavedQuizId(data.quizId);
      loadQuizzes();
      showAlert("Success", isPastSermon ? "📁 Saved to Catch-Up Archive (status: completed)!" : "✅ Saved as draft!", "success");
    } catch (err: any) {
      showAlert("Error", "Save failed: " + (err?.message || "Unknown error"), "error");
    } finally {
      setSaving(false);
    }
  }

  // ── Publish ──
  async function handlePublish() {
    if (!sermonDate) {
      showAlert("Error", "Please select or enter a Sunday sermon date.", "error");
      return;
    }

    // Past sermon: save directly to catch-up archive without feed spam or push notifications
    if (isPastSermon) {
      setPublishing(true);
      try {
        const res = await fetch("/api/quiz/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            quizId: savedQuizId,
            title,
            sermonDate,
            youtubeUrl: youtubeUrl || null,
            transcriptText: sermonText || null,
            announcementCaption: generatedCaption,
            questions: generatedQuestions,
            eventId: linkedEvent?.id || null,
            archiveMode: true,
            notifyArchiveMembers: notifyArchiveMembers,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        loadQuizzes();
        showAlert(
          "Saved to Catch-Up Archive!",
          notifyArchiveMembers
            ? "📁 This past Sunday sermon quiz was saved directly to Catch-Up Archive, and an in-app bell notification was sent to active members!"
            : "📁 This past Sunday sermon quiz was saved directly to the Catch-Up Archive! It is now available for members to catch up on, without spamming notifications or disrupting the current live week.",
          "success"
        );
        // Reset form for next Sunday backfill
        setTitle(""); setSermonDate(""); setSermonText(""); setYoutubeUrl(""); setLinkedEvent(null);
        setGeneratedCaption(""); setGeneratedQuestions([]); setSavedQuizId(null);
      } catch (err: any) {
        showAlert("Error", "Archive failed: " + (err?.message || "Unknown error"), "error");
      } finally {
        setPublishing(false);
      }
      return;
    }

    // Live sermon (current week):
    setPublishing(true);
    try {
      let qId = savedQuizId;
      if (!qId) {
        const res = await fetch("/api/quiz/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            sermonDate,
            youtubeUrl: youtubeUrl || null,
            transcriptText: sermonText || null,
            announcementCaption: generatedCaption,
            questions: generatedQuestions,
            eventId: linkedEvent?.id || null,
            archiveMode: false,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        qId = data.quizId;
        setSavedQuizId(qId);
      }

      const pubRes = await fetch("/api/quiz/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId: qId }),
      });
      const pubData = await pubRes.json();
      if (!pubRes.ok) throw new Error(pubData.error);

      loadQuizzes();
      showAlert("Success", "🚀 Quiz published! Announcement posted to community feed.", "success");
      setTitle(""); setSermonDate(""); setSermonText(""); setYoutubeUrl(""); setLinkedEvent(null);
      setGeneratedCaption(""); setGeneratedQuestions([]); setSavedQuizId(null);
    } catch (err: any) {
      showAlert("Error", "Publish failed: " + (err?.message || "Unknown error"), "error");
    } finally {
      setPublishing(false);
    }
  }

  // ── Update a question field ──
  function updateQuestion(idx: number, field: keyof GeneratedQuestion, value: any) {
    setGeneratedQuestions((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  }

  // ── Load rewards for a quiz ──
  async function loadRewards(quizId: number) {
    if (selectedQuizForRewards === quizId) {
      setSelectedQuizForRewards(null);
      setRewards([]);
      return;
    }
    setSelectedQuizForRewards(quizId);
    setLoadingRewardsId(quizId);
    try {
      const res = await fetch(`/api/quiz/rewards?quizId=${quizId}`);
      if (res.ok) setRewards(await res.json());
    } catch (err) {
      console.error("Failed to fetch rewards:", err);
    } finally {
      setLoadingRewardsId(null);
    }
  }

  async function markDistributed(rewardId: number) {
    try {
      await fetch("/api/quiz/rewards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rewardId }),
      });
      if (selectedQuizForRewards) loadRewards(selectedQuizForRewards);
    } catch {}
  }

  if (status === "loading") return <div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>;

  // ── Styles ──
  const S = {
    page: {
      padding: "20px",
      maxWidth: "700px",
      margin: "0 auto",
    } as React.CSSProperties,
    section: {
      background: "#fff",
      borderRadius: "16px",
      padding: "24px",
      marginBottom: "20px",
      boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    } as React.CSSProperties,
    sectionTitle: {
      fontSize: "1.1rem",
      fontWeight: 700,
      color: "#1a202c",
      marginBottom: "16px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    } as React.CSSProperties,
    label: {
      display: "block",
      fontSize: "0.85rem",
      fontWeight: 600,
      color: "#4a5568",
      marginBottom: "6px",
      marginTop: "16px",
    } as React.CSSProperties,
    input: {
      width: "100%",
      padding: "12px 14px",
      borderRadius: "10px",
      border: "1.5px solid #e2e8f0",
      fontSize: "0.95rem",
      outline: "none",
      background: "#f7fafc",
      boxSizing: "border-box" as const,
    } as React.CSSProperties,
    textarea: {
      width: "100%",
      padding: "12px 14px",
      borderRadius: "10px",
      border: "1.5px solid #e2e8f0",
      fontSize: "0.95rem",
      outline: "none",
      background: "#f7fafc",
      fontFamily: "inherit",
      resize: "vertical" as const,
      boxSizing: "border-box" as const,
    } as React.CSSProperties,
    btn: {
      background: "linear-gradient(135deg, #4EB1CB 0%, #38A89D 100%)",
      color: "#fff",
      border: "none",
      borderRadius: "12px",
      padding: "14px 28px",
      fontSize: "1rem",
      fontWeight: 700,
      cursor: "pointer",
      marginTop: "20px",
      boxShadow: "0 4px 15px rgba(78,177,203,0.3)",
    } as React.CSSProperties,
    btnSecondary: {
      background: "#edf2f7",
      color: "#2d3748",
      border: "none",
      borderRadius: "12px",
      padding: "14px 28px",
      fontSize: "1rem",
      fontWeight: 600,
      cursor: "pointer",
      marginTop: "20px",
    } as React.CSSProperties,
    questionCard: {
      background: "#f7fafc",
      borderRadius: "12px",
      padding: "20px",
      marginBottom: "16px",
      border: "1.5px solid #e2e8f0",
    } as React.CSSProperties,
    badge: (color: string) => ({
      display: "inline-block",
      background: color,
      color: "#fff",
      fontSize: "0.75rem",
      fontWeight: 700,
      padding: "3px 10px",
      borderRadius: "12px",
      marginRight: "8px",
    } as React.CSSProperties),
    statusBadge: (status: string) => {
      const colors: Record<string, string> = {
        draft: "#ecc94b",
        published: "#48BB78",
        completed: "#a0aec0",
      };
      return {
        display: "inline-block",
        background: colors[status] || "#a0aec0",
        color: "#fff",
        fontSize: "0.75rem",
        fontWeight: 700,
        padding: "3px 10px",
        borderRadius: "12px",
      } as React.CSSProperties;
    },
    error: {
      background: "#fff5f5",
      color: "#c53030",
      padding: "12px 16px",
      borderRadius: "10px",
      fontSize: "0.9rem",
      marginTop: "12px",
    } as React.CSSProperties,
  };

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", marginBottom: "20px" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#1a202c", margin: "0 0 4px" }}>
            🧠 Quiz for Christ
          </h1>
          <p style={{ color: "#718096", fontSize: "0.9rem", margin: 0 }}>
            Create and manage weekly sermon-based quizzes
          </p>
        </div>
        {session?.user?.role === "admin" && (
          <button
            type="button"
            onClick={() => router.push("/quiz/admin/live")}
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #0e7490 100%)",
              color: "#ffffff",
              border: "1px solid #4EB1CB",
              borderRadius: "10px",
              padding: "10px 16px",
              fontSize: "0.84rem",
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
              boxShadow: "0 4px 12px rgba(14, 116, 144, 0.2)",
            }}
          >
            Live Analytics Radar →
          </button>
        )}
      </div>

      {/* ═══ Quiz Access Mode Toggle ═══ */}
      <div
        style={{
          ...S.section,
          border: dripEnabled ? "1.5px solid #e2e8f0" : "1.5px solid #4EB1CB",
          background: dripEnabled ? "#ffffff" : "#f0fdfa",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
          padding: "18px 20px",
        }}
      >
        <div style={{ flex: 1, minWidth: "220px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <strong style={{ fontSize: "0.98rem", color: "#0f172a" }}>
              Drip Delay &amp; 1-Quiz Limit
            </strong>
            <span
              style={{
                fontSize: "0.72rem",
                fontWeight: 700,
                padding: "2px 9px",
                borderRadius: "999px",
                background: dripEnabled ? "#fef3c7" : "#ccfbf1",
                color: dripEnabled ? "#92400e" : "#0f766e",
                whiteSpace: "nowrap",
              }}
            >
              {loadingSettings ? "Loading..." : dripEnabled ? "Enabled (Drip Mode)" : "Disabled (All Unlocked)"}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: "0.82rem", color: "#475569", lineHeight: 1.45 }}>
            {dripEnabled
              ? "Questions unlock 1 per day and members can take 1 active quiz at a time."
              : "All quizzes and all 7 items are open right now with zero waiting."}
          </p>
        </div>

        <button
          type="button"
          disabled={loadingSettings || savingDripToggle}
          onClick={handleToggleDripMode}
          style={{
            background: dripEnabled ? "#0f172a" : "#4EB1CB",
            color: "#ffffff",
            border: "none",
            borderRadius: "10px",
            padding: "10px 16px",
            fontSize: "0.85rem",
            fontWeight: 700,
            cursor: loadingSettings || savingDripToggle ? "not-allowed" : "pointer",
            opacity: loadingSettings || savingDripToggle ? 0.65 : 1,
            whiteSpace: "nowrap",
          }}
        >
          {savingDripToggle
            ? "Saving..."
            : dripEnabled
              ? "Disable Drip (Unlock All)"
              : "Enable Drip & 1-Quiz Lock"}
        </button>
      </div>

      {/* ═══ Internal Leaderboard (Admin Only) ═══ */}
      <div style={{ ...S.section, border: "1.5px solid #cbd5e1" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <strong style={{ fontSize: "1.02rem", color: "#0f172a" }}>
                Internal Leaderboard
              </strong>
              <span
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: "#fef3c7",
                  color: "#92400e",
                  border: "1px solid #fde68a",
                  whiteSpace: "nowrap",
                }}
              >
                Admin Only · Hidden from Members
              </span>
            </div>
            <p style={{ margin: "3px 0 0", fontSize: "0.8rem", color: "#64748b" }}>
              Private standings for Thanksgiving Grand Prizes &amp; Giveaway selection.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              type="button"
              onClick={loadAdminLeaderboard}
              disabled={loadingLeaderboard}
              style={{
                background: "#f1f5f9",
                color: "#334155",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                padding: "7px 12px",
                fontSize: "0.78rem",
                fontWeight: 700,
                cursor: loadingLeaderboard ? "not-allowed" : "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {loadingLeaderboard ? "Refreshing..." : "Refresh"}
            </button>
            <button
              type="button"
              onClick={() => setLeaderboardOpen((o) => !o)}
              style={{
                background: "#0f172a",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "7px 12px",
                fontSize: "0.78rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {leaderboardOpen ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {leaderboardOpen && (
          <div style={{ marginTop: "14px" }}>
            {/* Tabs */}
            <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
              <button
                type="button"
                onClick={() => setLeaderboardTab("allTime")}
                style={{
                  padding: "7px 14px",
                  borderRadius: "999px",
                  border: leaderboardTab === "allTime" ? "1.5px solid #4EB1CB" : "1px solid #e2e8f0",
                  background: leaderboardTab === "allTime" ? "#ecfeff" : "#ffffff",
                  color: leaderboardTab === "allTime" ? "#0e7490" : "#475569",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                All-Time Top ({allTimeLeaders.length})
              </button>
              <button
                type="button"
                onClick={() => setLeaderboardTab("weekly")}
                style={{
                  padding: "7px 14px",
                  borderRadius: "999px",
                  border: leaderboardTab === "weekly" ? "1.5px solid #4EB1CB" : "1px solid #e2e8f0",
                  background: leaderboardTab === "weekly" ? "#ecfeff" : "#ffffff",
                  color: leaderboardTab === "weekly" ? "#0e7490" : "#475569",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Latest Sunday ({weeklyLeaders.length})
              </button>
            </div>

            {leaderboardTab === "weekly" && activeQuizTitle && (
              <div style={{ fontSize: "0.76rem", color: "#64748b", marginBottom: "8px" }}>
                Sermon: <strong style={{ color: "#1e293b" }}>{activeQuizTitle}</strong>
              </div>
            )}

            {loadingLeaderboard ? (
              <p style={{ fontSize: "0.84rem", color: "#64748b", margin: "12px 0" }}>
                Loading standings...
              </p>
            ) : (leaderboardTab === "allTime" ? allTimeLeaders : weeklyLeaders).length === 0 ? (
              <p style={{ fontSize: "0.84rem", color: "#94a3b8", margin: "12px 0" }}>
                No quiz submissions recorded yet.
              </p>
            ) : (
              <div style={{ maxHeight: "360px", overflowY: "auto", border: "1px solid #f1f5f9", borderRadius: "12px" }}>
                {(leaderboardTab === "allTime" ? allTimeLeaders : weeklyLeaders).map((entry, idx) => (
                  <div
                    key={entry.member.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      padding: "9px 12px",
                      borderBottom: "1px solid #f1f5f9",
                      background: idx < 3 ? "#f8fafc" : "#ffffff",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                      <span
                        style={{
                          width: "26px",
                          fontSize: "0.82rem",
                          fontWeight: 800,
                          color: idx === 0 ? "#ca8a04" : idx === 1 ? "#64748b" : idx === 2 ? "#b45309" : "#94a3b8",
                          flexShrink: 0,
                        }}
                      >
                        #{idx + 1}
                      </span>
                      <div
                        style={{
                          width: "32px",
                          height: "32px",
                          borderRadius: "50%",
                          background: "#4EB1CB",
                          overflow: "hidden",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {entry.member.profilePicture ? (
                          <img
                            src={`/uploads/profile_pictures/${entry.member.profilePicture}`}
                            alt=""
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        ) : (
                          <span style={{ color: "#ffffff", fontSize: "0.72rem", fontWeight: 700 }}>
                            {`${entry.member.firstName?.[0] || ""}${entry.member.lastName?.[0] || ""}`.toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {entry.member.firstName} {entry.member.lastName}
                        </div>
                        {typeof entry.answered === "number" && (
                          <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                            {entry.answered} items answered
                            {"accuracy" in entry && typeof entry.accuracy === "number" ? ` · ${entry.accuracy}% accuracy` : ""}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <span style={{ fontSize: "0.92rem", fontWeight: 800, color: "#0e7490" }}>
                        {entry.score}
                      </span>
                      <span style={{ fontSize: "0.74rem", color: "#64748b", marginLeft: "3px" }}>
                        {leaderboardTab === "weekly" ? "/7" : "pts"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ═══ Section 1: Create New Quiz ═══ */}
      <div style={S.section}>
        <div style={S.sectionTitle}>
          ✨ Create New Quiz Week
        </div>

        {/* Sunday Sermon Date */}
        <div style={{ marginTop: "16px" }}>
          <label style={S.label}>📅 Sunday Sermon Date (Required)</label>
          <input
            type="date"
            value={sermonDate}
            onChange={(e) => handleDateChange(e.target.value)}
            style={{
              ...S.input,
              fontSize: "1rem",
              fontWeight: 600,
              color: "#1e293b",
            }}
          />
          <p style={{ margin: "4px 0 0", fontSize: "0.8rem", color: "#64748b" }}>
            Pick any past Sunday to backfill into the Catch-Up Archive, or select the current Sunday to launch live.
          </p>
        </div>

        {/* Mode Indicator Badge */}
        {sermonDate && (
          isPastSermon ? (
            <div
              style={{
                marginTop: "12px",
                padding: "12px 14px",
                borderRadius: "10px",
                background: "#f0fdf4",
                border: "1.5px solid #86efac",
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
              }}
            >
              <span style={{ fontSize: "1.3rem" }}>📁</span>
              <div style={{ fontSize: "0.85rem", color: "#166534" }}>
                <strong style={{ display: "block", fontSize: "0.9rem", marginBottom: "2px" }}>
                  Catch-Up Archive Mode ({new Date(sermonDate + "T00:00:00").toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })})
                </strong>
                This sermon date is in the past (&gt; 7 days). When saved, it goes directly to the <strong>Catch-Up Archive</strong> (status: completed). Members will be able to unlock it via their 7-day catch-up pass without disrupting the current live week!

                <div style={{ marginTop: "10px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <input
                    type="checkbox"
                    id="notifyArchiveMembers"
                    checked={notifyArchiveMembers}
                    onChange={(e) => setNotifyArchiveMembers(e.target.checked)}
                    style={{ width: "16px", height: "16px", cursor: "pointer", accentColor: "#166534" }}
                  />
                  <label htmlFor="notifyArchiveMembers" style={{ fontSize: "0.82rem", fontWeight: 700, color: "#14532d", cursor: "pointer" }}>
                    🔔 Send in-app notification to active members about this archive quiz (Zero SMS)
                  </label>
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                marginTop: "12px",
                padding: "12px 14px",
                borderRadius: "10px",
                background: "#eff6ff",
                border: "1.5px solid #93c5fd",
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
              }}
            >
              <span style={{ fontSize: "1.3rem" }}>🌟</span>
              <div style={{ fontSize: "0.85rem", color: "#1e40af" }}>
                <strong style={{ display: "block", fontSize: "0.9rem", marginBottom: "2px" }}>
                  Current Live Week Mode ({new Date(sermonDate + "T00:00:00").toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })})
                </strong>
                This sermon is within the active Sunday window. When published, it will become the active live quiz for the entire church and post an announcement to the community feed.
              </div>
            </div>
          )
        )}

        {/* Linked Event (Optional / Auto-Matched) */}
        <div ref={dropdownRef} style={{ marginTop: "16px", position: "relative" }}>
          <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>
            🔗 Linked Church Event (Optional — Links Slides & Speaker)
          </span>
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "12px 14px",
              borderRadius: "10px",
              border: "1.5px solid #cbd5e1",
              background: "#fff",
              fontSize: "0.95rem",
              fontWeight: 600,
              color: linkedEvent ? "#0f172a" : "#64748b",
              cursor: "pointer",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>
              {linkedEvent ? (
                <>
                  {linkedEvent.title}{" "}
                  <span style={{ fontSize: "0.8rem", color: "#4EB1CB", fontWeight: 700, marginLeft: "8px" }}>
                    ({new Date(linkedEvent.eventDate).toLocaleDateString()})
                  </span>
                </>
              ) : (
                "Choose an event to link slides (optional)..."
              )}
            </span>
            <span>{dropdownOpen ? "▲" : "▼"}</span>
          </button>

          {dropdownOpen && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: "#fff",
                border: "1.5px solid #cbd5e1",
                borderRadius: "10px",
                marginTop: "4px",
                zIndex: 100,
                boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                padding: "8px",
              }}
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, speaker, or date..."
                style={{
                  ...S.input,
                  background: "#fff",
                  border: "1px solid #cbd5e1",
                  marginBottom: "8px",
                  padding: "8px 12px",
                }}
                autoFocus
              />
              <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                {allEvents.filter((ev) => {
                  const query = searchQuery.toLowerCase();
                  const titleMatch = ev.title.toLowerCase().includes(query);
                  const dateMatch = new Date(ev.eventDate).toLocaleDateString().toLowerCase().includes(query);
                  const speakerMatch = ev.speaker ? ev.speaker.toLowerCase().includes(query) : false;
                  return titleMatch || dateMatch || speakerMatch;
                }).length === 0 ? (
                  <div style={{ padding: "8px", color: "#64748b", fontSize: "0.9rem" }}>No events found</div>
                ) : (
                  allEvents.filter((ev) => {
                    const query = searchQuery.toLowerCase();
                    const titleMatch = ev.title.toLowerCase().includes(query);
                    const dateMatch = new Date(ev.eventDate).toLocaleDateString().toLowerCase().includes(query);
                    const speakerMatch = ev.speaker ? ev.speaker.toLowerCase().includes(query) : false;
                    return titleMatch || dateMatch || speakerMatch;
                  }).map((ev) => {
                    const slides = ev.presentationSlides;
                    const slideCount = slides
                      ? (Array.isArray(slides)
                          ? slides.length
                          : JSON.parse(JSON.stringify(slides)).length || 0)
                      : 0;
                    return (
                      <div
                        key={ev.id}
                        onClick={() => selectEvent(ev)}
                        style={{
                          padding: "8px 12px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          background: linkedEvent?.id === ev.id ? "#eff6ff" : "transparent",
                          transition: "background 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          if (linkedEvent?.id !== ev.id) e.currentTarget.style.background = "#f1f5f9";
                        }}
                        onMouseLeave={(e) => {
                          if (linkedEvent?.id !== ev.id) e.currentTarget.style.background = "transparent";
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontWeight: 600, fontSize: "0.9rem", color: "#1e293b" }}>{ev.title}</span>
                          <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                            {new Date(ev.eventDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.8rem", color: slideCount > 0 ? "#48BB78" : "#94a3b8", display: "flex", alignItems: "center", gap: "4px", marginTop: "2px" }}>
                          {slideCount > 0 ? (
                            <>📽️ Slides: Yes ({slideCount} slides)</>
                          ) : (
                            <>📽️ Slides: None</>
                          )}
                          {ev.speaker && <span style={{ color: "#64748b" }}>• Speaker: {ev.speaker}</span>}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
          {linkedEvent ? (
            <div style={{ marginTop: "6px", fontSize: "0.82rem", color: "#64748b", display: "flex", alignItems: "center", gap: "6px" }}>
              <span>Selected: <strong style={{ color: "#0f172a" }}>{linkedEvent.title}</strong> on {new Date(linkedEvent.eventDate).toLocaleDateString()}</span>
              <button
                type="button"
                onClick={() => setLinkedEvent(null)}
                style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: "0.8rem", textDecoration: "underline", padding: 0 }}
              >
                (Unlink)
              </button>
            </div>
          ) : sermonDate ? (
            <div style={{ marginTop: "6px", fontSize: "0.82rem", color: "#64748b" }}>
              ℹ️ No specific calendar event linked. A Sunday Service event record will be automatically associated.
            </div>
          ) : null}
        </div>

        <label style={S.label}>📺 YouTube Sermon Video URL (Optional)</label>
        <div style={{ display: "flex", gap: "8px", alignItems: "stretch", flexWrap: "wrap" }}>
          <input
            type="text"
            value={youtubeUrl}
            onChange={(e) => {
              setYoutubeUrl(e.target.value);
              setTranscriptError("");
            }}
            placeholder="e.g. https://www.youtube.com/watch?v=... or https://youtu.be/..."
            style={{ ...S.input, flex: "1 1 280px" }}
          />
          <button
            type="button"
            onClick={handleFetchTranscript}
            disabled={fetchingTranscript || !youtubeUrl?.trim()}
            style={{
              padding: "12px 18px",
              borderRadius: "10px",
              border: "none",
              background: fetchingTranscript
                ? "#cbd5e1"
                : "linear-gradient(135deg, #4EB1CB 0%, #38A89D 100%)",
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.85rem",
              cursor: fetchingTranscript || !youtubeUrl?.trim() ? "not-allowed" : "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              whiteSpace: "nowrap",
              boxShadow: "0 2px 8px rgba(78,177,203,0.25)",
              transition: "opacity 0.2s, transform 0.1s",
            }}
            onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.98)")}
            onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            {fetchingTranscript ? (
              <>⏳ Scraping CC...</>
            ) : (
              <>📥 Fetch CC / Transcript</>
            )}
          </button>
        </div>

        {transcriptMeta && (
          <div
            style={{
              marginTop: "10px",
              padding: "10px 14px",
              borderRadius: "10px",
              background: "#f0fdf4",
              border: "1px solid #86efac",
              fontSize: "0.84rem",
              color: "#166534",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ fontSize: "1.1rem" }}>💬</span>
              <span>
                <strong>{transcriptMeta.wordCount.toLocaleString()} words</strong> extracted from YouTube CC (
                {transcriptMeta.language}). Populated into sermon notes below.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setTranscriptMeta(null);
                setSermonText("");
              }}
              style={{
                background: "none",
                border: "none",
                color: "#15803d",
                fontSize: "0.78rem",
                textDecoration: "underline",
                cursor: "pointer",
                padding: "2px 4px",
                fontWeight: 600,
              }}
            >
              Clear
            </button>
          </div>
        )}

        {transcriptError && (
          <div
            style={{
              marginTop: "8px",
              padding: "10px 14px",
              borderRadius: "10px",
              background: "#fff7ed",
              border: "1px solid #fdba74",
              fontSize: "0.83rem",
              color: "#9a3412",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span>⚠️</span>
            <span>{transcriptError}</span>
          </div>
        )}

        <p style={{ color: "#a0aec0", fontSize: "0.8rem", margin: "6px 0 8px" }}>
          Embeds sermon replay for congregation. Click <strong>Fetch CC / Transcript</strong> to scrape video captions directly.
        </p>

        {/* 1-Click Browser Grabber Bookmarklet */}
        <div
          style={{
            marginTop: "10px",
            marginBottom: "16px",
            padding: "12px 14px",
            borderRadius: "10px",
            background: "#f8fafc",
            border: "1.5px dashed #cbd5e1",
            fontSize: "0.82rem",
            color: "#334155",
          }}
        >
          <div style={{ fontWeight: 700, color: "#0f172a", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
            <span>⚡ 1-Click YouTube CC Grabber Bookmarklet</span>
          </div>
          <p style={{ margin: "0 0 8px", color: "#64748b", lineHeight: "1.4" }}>
            Because YouTube blocks cloud servers (DigitalOcean) from automated scraping, drag this button to your Chrome Bookmarks Bar once. When on any sermon on YouTube, click it to instantly copy all CC captions directly from your browser!
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <a
              ref={(el) => {
                // React blocks javascript: hrefs, so attach it directly to the DOM node.
                if (el) el.setAttribute("href", SERMON_CC_BOOKMARKLET);
              }}
              draggable
              onClick={(e) => {
                e.preventDefault();
                showAlert(
                  "Drag it, don't click it",
                  "Drag this blue button up to your Bookmarks Bar. Then open the sermon on YouTube and click the bookmark there.",
                  "info"
                );
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
                color: "#fff",
                padding: "8px 14px",
                borderRadius: "8px",
                fontWeight: 700,
                fontSize: "0.82rem",
                textDecoration: "none",
                cursor: "grab",
                boxShadow: "0 2px 6px rgba(2,132,199,0.3)",
              }}
            >
              🧠 Copy Sermon CC
            </a>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(SERMON_CC_BOOKMARKLET);
                  showAlert("Bookmarklet code copied", "Create a new bookmark, name it 'Copy Sermon CC', and paste this into the URL field.", "success");
                } catch {
                  showAlert("Copy failed", "Your browser blocked clipboard access.", "error");
                }
              }}
              style={{ background: "none", border: "none", color: "#0369a1", textDecoration: "underline", fontSize: "0.78rem", cursor: "pointer", padding: 0 }}
            >
              Can't drag? Copy the code instead
            </button>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "16px",
            marginBottom: "6px",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <label style={{ ...S.label, margin: 0 }}>
            Sermon Notes / Transcript (Optional if YouTube CC or Slides exist)
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {sermonText && (
              <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>
                {sermonText.split(/\s+/).filter(Boolean).length.toLocaleString()} words ({sermonText.length.toLocaleString()} chars)
              </span>
            )}
            <button
              type="button"
              onClick={handlePasteFromClipboard}
              style={{
                background: "#f1f5f9",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                padding: "4px 10px",
                fontSize: "0.78rem",
                fontWeight: 700,
                color: "#1e293b",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              📋 Paste from Clipboard
            </button>
          </div>
        </div>
        <textarea
          value={sermonText}
          onChange={(e) => setSermonText(e.target.value)}
          placeholder={
            youtubeUrl?.trim()
              ? "Leave blank to auto-generate quiz directly from YouTube CC captions, or paste custom notes here..."
              : linkedEvent?.presentationSlides
              ? "Leave blank to auto-generate from presentation slides, or paste notes here..."
              : "Paste sermon notes, script, or click 'Fetch CC / Transcript' above..."
          }
          rows={12}
          style={S.textarea}
        />
        <p style={{ color: "#a0aec0", fontSize: "0.8rem", marginTop: "4px" }}>
          Notes are optional when a YouTube URL with captions is provided or slides exist. You can also edit the fetched transcript or add pastor study notes here to enrich the questions.
        </p>

        {genError && <div style={S.error}>{genError}</div>}

        <button
          onClick={handleGenerate}
          disabled={generating}
          style={{ ...S.btn, opacity: generating ? 0.6 : 1 }}
        >
          {generating ? "🤖 AI is generating quiz..." : "🤖 Generate Quiz"}
        </button>

        {generating && (
          <div style={{ marginTop: "16px" }}>
            <div style={{ width: "100%", height: "8px", background: "#cbd5e1", borderRadius: "4px", overflow: "hidden" }}>
              <div
                style={{
                  width: `${genProgress}%`,
                  height: "100%",
                  background: "linear-gradient(135deg, #4EB1CB 0%, #38A89D 100%)",
                  borderRadius: "4px",
                  transition: "width 0.4s ease-out",
                }}
              />
            </div>
            <p style={{ margin: "8px 0 0", fontSize: "0.82rem", color: "#64748b", fontStyle: "italic", textAlign: "center" }}>
              ✨ {genFootnote}
            </p>
          </div>
        )}

        {transcriptSource && (
          <p style={{ color: "#48BB78", fontSize: "0.85rem", marginTop: "12px" }}>
            ✅ Transcript source: {transcriptSource === "youtube" ? "YouTube captions" : "Manual input"}
          </p>
        )}
      </div>

      {/* ═══ Section 2: Preview & Edit ═══ */}
      {generatedQuestions.length > 0 && (
        <div style={S.section}>
          <div style={S.sectionTitle}>
            📋 Preview & Edit
          </div>

          {/* Quiz Title */}
          <label style={S.label}>🏷️ Quiz Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ ...S.input, background: "#fff", border: "1.5px solid #4EB1CB", marginBottom: "16px" }}
          />

          {/* Announcement caption */}
          <label style={S.label}>📺 Announcement Caption</label>
          <textarea
            value={generatedCaption}
            onChange={(e) => setGeneratedCaption(e.target.value)}
            rows={5}
            style={S.textarea}
          />

          {/* Question cards */}
          <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#2d3748", marginTop: "24px", marginBottom: "12px" }}>
            Quiz Questions
          </h3>

          {generatedQuestions.map((q, idx) => {
            const typeInfo = QUIZ_TYPE_LABELS[q.questionType] || { label: q.questionType, difficulty: "?", emoji: "❓" };
            return (
              <div key={idx} style={S.questionCard}>
                <div style={{ marginBottom: "12px" }}>
                  <span style={S.badge("#4EB1CB")}>Day {q.dayNumber}</span>
                  <span style={S.badge("#0284c7")}>{typeInfo.emoji} {typeInfo.label}</span>
                  <span style={{ color: "#a0aec0", fontSize: "0.8rem" }}>{typeInfo.difficulty}</span>
                </div>

                <label style={{ ...S.label, marginTop: "8px" }}>Question</label>
                <textarea
                  value={q.questionText}
                  onChange={(e) => updateQuestion(idx, "questionText", e.target.value)}
                  rows={2}
                  style={S.textarea}
                />

                <label style={S.label}>Correct Answer</label>
                <textarea
                  value={q.correctAnswer}
                  onChange={(e) => updateQuestion(idx, "correctAnswer", e.target.value)}
                  rows={2}
                  style={S.textarea}
                />

                {q.options && Array.isArray(q.options) && (
                  <>
                    <label style={S.label}>Options (one per line)</label>
                    <textarea
                      value={Array.isArray(q.options) ? q.options.join("\n") : ""}
                      onChange={(e) => updateQuestion(idx, "options", e.target.value.split("\n").filter(Boolean))}
                      rows={q.options.length || 4}
                      style={S.textarea}
                    />
                  </>
                )}

                <label style={S.label}>Hint (optional)</label>
                <input
                  type="text"
                  value={q.hint || ""}
                  onChange={(e) => updateQuestion(idx, "hint", e.target.value)}
                  style={S.input}
                />

                <label style={S.label}>Explanation (shown after answer)</label>
                <textarea
                  value={q.explanation || ""}
                  onChange={(e) => updateQuestion(idx, "explanation", e.target.value)}
                  rows={2}
                  style={S.textarea}
                />
              </div>
            );
          })}

          {/* Action buttons */}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "24px" }}>
            <button onClick={handleSave} disabled={saving} style={{ ...S.btnSecondary, opacity: saving ? 0.6 : 1 }}>
              {saving ? "Saving..." : "💾 Save as Draft"}
            </button>
            <button
              onClick={handlePublish}
              disabled={publishing || saving}
              style={{
                ...S.btn,
                background: isPastSermon
                  ? "linear-gradient(135deg, #10b981 0%, #059669 100%)"
                  : "linear-gradient(135deg, #4EB1CB 0%, #38A89D 100%)",
                boxShadow: isPastSermon
                  ? "0 4px 15px rgba(16, 185, 129, 0.3)"
                  : "0 4px 15px rgba(78, 177, 203, 0.3)",
                opacity: (publishing || saving) ? 0.6 : 1,
              }}
            >
              {publishing
                ? (isPastSermon ? "Archiving..." : "Publishing...")
                : (isPastSermon ? "📁 Save to Catch-Up Archive" : "🚀 Publish Live Quiz Week")}
            </button>
          </div>
        </div>
      )}

      {/* ═══ Section: Announce Weekly Rewards ═══ */}
      <div style={S.section}>
        <div style={S.sectionTitle}>
          🎁 Announce Weekly Rewards
        </div>
        <p style={{ color: "#718096", fontSize: "0.85rem", margin: "-8px 0 16px" }}>
          Announce prizes for the current active quiz to motivate the church! This will post to the feed and link to the quiz page.
        </p>

        <label style={S.label}>Score Requirement Tier</label>
        <select
          value={rewardTier}
          onChange={(e) => setRewardTier(e.target.value)}
          style={S.input}
        >
          <option value="PERFECT">🏆 Perfect Score (7/7 Correct)</option>
          <option value="EXCELLENT">🌟 Excellent Score (6/7 Correct)</option>
          <option value="GOOD">👏 Good Score (5/7 or 4/7 Correct)</option>
          <option value="PARTICIPANT">🙏 Sincere Participation</option>
        </select>

        <label style={S.label}>Reward Title</label>
        <input
          type="text"
          value={rewardTitle}
          onChange={(e) => setRewardTitle(e.target.value)}
          placeholder="e.g. HGF Statement T-Shirt"
          style={S.input}
        />

        <label style={S.label}>Prize Description (Optional)</label>
        <textarea
          value={rewardDescription}
          onChange={(e) => setRewardDescription(e.target.value)}
          placeholder="Describe the reward or instructions on how to claim..."
          rows={3}
          style={S.textarea}
        />

        <label style={S.label}>Upload Reward Image (Optional)</label>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginTop: "8px" }}>
          <button
            type="button"
            onClick={() => rewardFileInputRef.current?.click()}
            disabled={uploadingRewardImage}
            style={{
              background: "#edf2f7",
              color: "#2d3748",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              padding: "10px 16px",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {uploadingRewardImage ? "⏳ Uploading..." : "📷 Choose Image"}
          </button>
          <input
            ref={rewardFileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              if (e.target.files?.[0]) {
                handleRewardImageUpload(e.target.files[0]);
              }
              e.target.value = "";
            }}
          />
          {rewardImageUrl && (
            <div style={{ position: "relative", width: 60, height: 60, borderRadius: "8px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
              <img
                src={`/uploads/${rewardImageUrl}`}
                alt="Reward Preview"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <button
                type="button"
                onClick={() => setRewardImageUrl("")}
                style={{
                  position: "absolute",
                  top: 2,
                  right: 2,
                  background: "rgba(0,0,0,0.6)",
                  color: "white",
                  border: "none",
                  borderRadius: "50%",
                  width: 16,
                  height: 16,
                  fontSize: "9px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>
          )}
        </div>

        <button
          onClick={handleAnnounceReward}
          disabled={announcingReward || uploadingRewardImage}
          style={{
            ...S.btn,
            background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
            boxShadow: "0 4px 15px rgba(245,158,11,0.3)",
            opacity: (announcingReward || uploadingRewardImage) ? 0.6 : 1,
            marginTop: "24px"
          }}
        >
          {announcingReward ? "⏳ Saving..." : hasExistingReward ? "✏️ Update Reward & Post" : "📢 Announce Reward & Post"}
        </button>
      </div>

      {/* ═══ Section 3: Manage Existing Quizzes ═══ */}
      <div style={S.section}>
        <div style={{ ...S.sectionTitle, justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
          <span>📊 Manage Quizzes</span>
          <button
            onClick={handleBackfill}
            disabled={backfilling}
            style={{
              background: "linear-gradient(135deg, #FF9900 0%, #FF5E00 100%)",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              padding: "6px 14px",
              fontSize: "0.8rem",
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(255,153,0,0.2)",
              opacity: backfilling ? 0.6 : 1,
            }}
          >
            {backfilling ? "⚡ Backfilling..." : "⚡ Backfill Past Posts"}
          </button>
        </div>

        {loadingQuizzes ? (
          <p style={{ color: "#a0aec0" }}>Loading...</p>
        ) : existingQuizzes.length === 0 ? (
          <p style={{ color: "#a0aec0" }}>No quizzes created yet. Generate your first one above!</p>
        ) : (
          existingQuizzes.map((quiz: any) => (
            <div
              key={quiz.id}
              style={{
                padding: "16px",
                borderRadius: "12px",
                border: "1.5px solid #e2e8f0",
                marginBottom: "12px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                <div>
                  <strong style={{ color: "#1a202c" }}>{quiz.title}</strong>
                  <br />
                  <span style={{ color: "#a0aec0", fontSize: "0.8rem" }}>
                    {new Date(quiz.sermonDate).toLocaleDateString()}
                  </span>
                  <span
                    style={{
                      marginLeft: "8px",
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      padding: "2px 7px",
                      borderRadius: "999px",
                      background: quiz.youtubeVideoId ? "#ecfeff" : "#f8fafc",
                      color: quiz.youtubeVideoId ? "#0e7490" : "#64748b",
                      border: quiz.youtubeVideoId ? "1px solid #bae6fd" : "1px solid #e2e8f0",
                    }}
                  >
                    {quiz.youtubeVideoId ? "Video Linked" : "No Video Yet"}
                  </span>
                </div>
                <span style={S.statusBadge(quiz.status)}>{quiz.status}</span>
              </div>

              {quiz.rewardItems && quiz.rewardItems.length > 0 && (
                <div style={{ marginTop: "12px", padding: "10px 14px", background: "#f8fafc", borderRadius: "10px", border: "1px solid #edf2f7" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>🎁 Announced Rewards</span>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {quiz.rewardItems.map((item: any) => (
                      <div key={item.id} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.82rem", color: "#334155" }}>
                        <span style={{
                          background: item.rewardTier === "PERFECT" ? "#fef3c7" : "#eff6ff",
                          color: item.rewardTier === "PERFECT" ? "#d97706" : "#2563eb",
                          padding: "2px 6px",
                          borderRadius: "4px",
                          fontWeight: 700,
                          fontSize: "0.7rem",
                        }}>{item.rewardTier}</span>
                        <span style={{ fontWeight: 600 }}>{item.title}</span>
                        {item.imageUrl && (
                          <a
                            href={`/uploads/${item.imageUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "#4EB1CB", fontSize: "0.75rem", textDecoration: "none", fontWeight: 600 }}
                          >
                            [View Image]
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ marginTop: "12px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  onClick={() => setAnalyticsDrawer({ open: true, quizId: quiz.id, quizTitle: quiz.title })}
                  style={{
                    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px 14px",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: "0 2px 6px rgba(15, 23, 42, 0.2)",
                  }}
                >
                  <span>👥</span>
                  <span>Participants & Analytics ({quiz._count?.submissions || 0})</span>
                </button>

                {quiz.status !== "draft" && (
                  <button
                    onClick={() => loadRewards(quiz.id)}
                    style={{
                      background: "#edf2f7",
                      border: "none",
                      borderRadius: "8px",
                      padding: "8px 14px",
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      color: "#2d3748",
                      fontWeight: 600,
                    }}
                  >
                    🏆 View Rewards ({quiz._count?.rewards || 0})
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (editingVideoQuizId === quiz.id) {
                      setEditingVideoQuizId(null);
                      setVideoUrlDraft("");
                    } else {
                      setEditingVideoQuizId(quiz.id);
                      setVideoUrlDraft(quiz.youtubeUrl || "");
                    }
                  }}
                  style={{
                    background: quiz.youtubeVideoId ? "#ecfeff" : "#fff7ed",
                    border: quiz.youtubeVideoId ? "1px solid #bae6fd" : "1px solid #fed7aa",
                    borderRadius: "8px",
                    padding: "8px 14px",
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    color: quiz.youtubeVideoId ? "#0e7490" : "#c2410c",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  {quiz.youtubeVideoId ? "Edit YouTube Replay" : "+ Add YouTube Replay"}
                </button>
              </div>

              {editingVideoQuizId === quiz.id && (
                <div
                  style={{
                    marginTop: "12px",
                    padding: "12px",
                    background: "#f8fafc",
                    borderRadius: "10px",
                    border: "1px solid #e2e8f0",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                    YouTube Sermon Replay URL
                  </label>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <input
                      type="url"
                      value={videoUrlDraft}
                      onChange={(e) => setVideoUrlDraft(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      style={{
                        flex: 1,
                        minWidth: "200px",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "0.85rem",
                        background: "white",
                      }}
                    />
                    <button
                      type="button"
                      disabled={savingVideo}
                      onClick={() => handleSaveQuizVideo(quiz.id)}
                      style={{
                        background: "#4EB1CB",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        padding: "9px 16px",
                        fontSize: "0.84rem",
                        fontWeight: 700,
                        cursor: savingVideo ? "not-allowed" : "pointer",
                        opacity: savingVideo ? 0.65 : 1,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {savingVideo ? "Saving..." : "Save Video"}
                    </button>
                    <button
                      type="button"
                      disabled={savingVideo}
                      onClick={() => {
                        setEditingVideoQuizId(null);
                        setVideoUrlDraft("");
                      }}
                      style={{
                        background: "white",
                        color: "#475569",
                        border: "1px solid #cbd5e1",
                        borderRadius: "8px",
                        padding: "9px 12px",
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {selectedQuizForRewards === quiz.id && (
                <div style={{ marginTop: "12px", padding: "12px", background: "#f7fafc", borderRadius: "10px" }}>
                  <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "8px", display: "flex", justifyContent: "space-between" }}>
                    <span>🏆 Rewards Summary</span>
                    {loadingRewardsId === quiz.id && <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Loading...</span>}
                  </h4>
                  {loadingRewardsId !== quiz.id && rewards.length === 0 ? (
                    <p style={{ color: "#718096", fontSize: "0.85rem", margin: 0, fontStyle: "italic" }}>
                      No players have claimed or qualified for rewards yet.
                    </p>
                  ) : (
                    rewards.map((r: any) => (
                      <div
                        key={r.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "8px 0",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: "0.9rem" }}>
                            {r.member?.firstName} {r.member?.lastName}
                          </strong>
                          <br />
                          <span style={{ color: "#718096", fontSize: "0.8rem" }}>
                            {r.rewardTier} · Score: {r.totalScore}/7 · {r.claimStatus}
                          </span>
                          {r.claimDetails && (
                            <span style={{ color: "#4EB1CB", fontSize: "0.8rem", marginLeft: "8px" }}>
                              {typeof r.claimDetails === "string" ? r.claimDetails : JSON.stringify(r.claimDetails)}
                            </span>
                          )}
                        </div>
                        {r.claimStatus !== "distributed" && (
                          <button
                            onClick={() => markDistributed(r.id)}
                            style={{
                              background: "#48BB78",
                              color: "#fff",
                              border: "none",
                              borderRadius: "8px",
                              padding: "6px 12px",
                              fontSize: "0.8rem",
                              cursor: "pointer",
                            }}
                          >
                            ✅ Distributed
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Alert modal */}
      <AlertModal
        open={alertModal.open}
        title={alertModal.title}
        message={alertModal.message}
        type={alertModal.type}
        onClose={() => setAlertModal((prev) => ({ ...prev, open: false }))}
      />

      {/* Participant Analytics Drawer */}
      <ParticipantAnalyticsDrawer
        quizId={analyticsDrawer.quizId}
        quizTitle={analyticsDrawer.quizTitle}
        isOpen={analyticsDrawer.open}
        onClose={() => setAnalyticsDrawer({ open: false, quizId: null, quizTitle: "" })}
      />
    </div>
  );
}

// ── AlertModal Component ──
interface AlertModalProps {
  open: boolean;
  title: string;
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
}

function AlertModal({ open, title, message, type, onClose }: AlertModalProps) {
  if (!open) return null;
  const isError = type === "error";
  const btnColor = isError ? "#ef4444" : "#4EB1CB";
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "white",
          borderRadius: "16px",
          padding: "1.75rem",
          width: "100%",
          maxWidth: 400,
          boxShadow: "0 20px 60px rgba(0,0,0,0.22)",
        }}
      >
        <h3
          style={{
            margin: "0 0 0.5rem",
            fontSize: "1.125rem",
            fontWeight: 800,
            color: "#0f172a",
          }}
        >
          {title}
        </h3>
        <p
          style={{
            margin: "0 0 1.5rem",
            fontSize: "0.9rem",
            color: "#64748b",
            lineHeight: 1.5,
          }}
        >
          {message}
        </p>
        <button
          onClick={onClose}
          style={{
            width: "100%",
            padding: "10px",
            border: "none",
            borderRadius: "8px",
            background: btnColor,
            color: "white",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          OK
        </button>
      </div>
    </div>
  );
}
