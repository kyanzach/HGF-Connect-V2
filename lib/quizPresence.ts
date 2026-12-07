/**
 * lib/quizPresence.ts — Real-Time Quiz for Christ Presence Registry
 *
 * Tracks members who are currently live on /quiz/hub or actively answering a quiz item.
 * Stored in process memory (globalThis) for zero-latency, zero-DB-overhead live monitoring
 * on the single-instance PM2 server. Entries automatically expire after 45 seconds without heartbeat.
 */

export interface LiveQuizPresence {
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
  sessionStartedAt: number; // epoch ms
  lastSeenAt: number; // epoch ms
}

const PRESENCE_TTL_MS = 45_000;

const globalStore = globalThis as unknown as {
  __hgfQuizLivePresence?: Map<number, LiveQuizPresence>;
};

function getMap(): Map<number, LiveQuizPresence> {
  if (!globalStore.__hgfQuizLivePresence) {
    globalStore.__hgfQuizLivePresence = new Map<number, LiveQuizPresence>();
  }
  return globalStore.__hgfQuizLivePresence;
}

export function upsertQuizPresence(entry: Omit<LiveQuizPresence, "sessionStartedAt" | "lastSeenAt"> & { sessionStartedAt?: number }) {
  const map = getMap();
  const now = Date.now();
  const existing = map.get(entry.memberId);

  // Preserve original session start time if still active within TTL
  const sessionStartedAt =
    existing && now - existing.lastSeenAt < PRESENCE_TTL_MS
      ? existing.sessionStartedAt
      : entry.sessionStartedAt || now;

  map.set(entry.memberId, {
    ...entry,
    sessionStartedAt,
    lastSeenAt: now,
  });
}

export function removeQuizPresence(memberId: number) {
  getMap().delete(memberId);
}

export function getActiveQuizPresences(): LiveQuizPresence[] {
  const map = getMap();
  const now = Date.now();
  const active: LiveQuizPresence[] = [];

  for (const [memberId, entry] of map.entries()) {
    if (now - entry.lastSeenAt > PRESENCE_TTL_MS) {
      map.delete(memberId);
    } else {
      active.push(entry);
    }
  }

  // Sort: actively answering first, then viewing quiz, then browsing hub; newest activity first
  const priority: Record<LiveQuizPresence["activity"], number> = {
    answering: 0,
    viewing_quiz: 1,
    browsing_hub: 2,
  };

  return active.sort((a, b) => priority[a.activity] - priority[b.activity] || b.lastSeenAt - a.lastSeenAt);
}
