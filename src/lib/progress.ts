import { vocabulary, VocabularyItem } from "@/data/vocabulary";
import { CardState, DAY } from "@/lib/fsrs";

export type Direction = "fr-ca" | "ca-fr";

export interface StudyCard {
  id: string;
  item: VocabularyItem;
  direction: Direction;
}

export interface Progress {
  cards: Record<string, CardState>;
  /** New cards introduced per local day, keyed by YYYY-MM-DD. */
  newIntroduced: { day: string; count: number };
}

export const NEW_CARDS_PER_DAY = 10;
/** Learning cards due within this window are shown early instead of ending the session. */
const LEARN_AHEAD_MS = 20 * 60_000;
const STORAGE_KEY = "vocab_progress_v1";

export const cardId = (item: VocabularyItem, direction: Direction) => `${item.word}::${direction}`;

export const ALL_CARDS: StudyCard[] = vocabulary.flatMap((item) =>
  (["fr-ca", "ca-fr"] as const).map((direction) => ({ id: cardId(item, direction), item, direction })),
);
const CARDS_BY_ID = new Map(ALL_CARDS.map((c) => [c.id, c]));

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

const emptyProgress = (): Progress => ({ cards: {}, newIntroduced: { day: "", count: 0 } });

export function loadProgress(): Progress {
  if (typeof window === "undefined") return emptyProgress();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...emptyProgress(), ...JSON.parse(raw) } : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

export function newCardsLeftToday(p: Progress, now: number): number {
  const used = p.newIntroduced.day === dayKey(now) ? p.newIntroduced.count : 0;
  return Math.max(0, NEW_CARDS_PER_DAY - used);
}

/**
 * New cards in curriculum order. The Catalan → French (production) card of a word only
 * becomes available the day after its French → Catalan card was first studied, so the two
 * directions are spaced instead of giving each other away.
 */
function newCards(p: Progress, now: number): StudyCard[] {
  const today = startOfDay(now);
  return ALL_CARDS.filter((c) => {
    if (p.cards[c.id]) return false;
    if (c.direction === "fr-ca") return true;
    const sibling = p.cards[cardId(c.item, "fr-ca")];
    return !!sibling && sibling.lastReview < today;
  });
}

const byDue = (p: Progress) => (a: string, b: string) => p.cards[a].due - p.cards[b].due;

export interface QueueSummary {
  learning: number;
  review: number;
  newCount: number;
}

export function summarize(p: Progress, now: number): QueueSummary {
  const endOfToday = startOfDay(now) + DAY;
  let learning = 0;
  let review = 0;
  for (const s of Object.values(p.cards)) {
    if (s.phase === "review" ? s.due < endOfToday : s.due <= now + LEARN_AHEAD_MS) {
      if (s.phase === "review") review++;
      else learning++;
    }
  }
  return { learning, review, newCount: Math.min(newCardsLeftToday(p, now), newCards(p, now).length) };
}

/** Pick the next card to study, or null when the session is done. */
export function nextCard(p: Progress, now: number, excludeId?: string): StudyCard | null {
  const ids = Object.keys(p.cards).filter((id) => CARDS_BY_ID.has(id));
  const endOfToday = startOfDay(now) + DAY;
  const pick = (candidates: string[]) => {
    const sorted = candidates.sort(byDue(p));
    const id = sorted.find((x) => x !== excludeId) ?? sorted[0];
    return id ? CARDS_BY_ID.get(id)! : null;
  };

  // 1. Learning cards that are due right now
  const learningDue = ids.filter((id) => p.cards[id].phase !== "review" && p.cards[id].due <= now);
  // 2. Reviews due today
  const reviewsDue = ids.filter((id) => p.cards[id].phase === "review" && p.cards[id].due < endOfToday);
  const first = pick(learningDue) ?? pick(reviewsDue);
  if (first) return first;

  // 3. New cards, within the daily limit
  if (newCardsLeftToday(p, now) > 0) {
    const fresh = newCards(p, now);
    if (fresh.length) return fresh[0];
  }

  // 4. Learn ahead: learning cards coming up soon
  const soon = ids.filter((id) => p.cards[id].phase !== "review" && p.cards[id].due <= now + LEARN_AHEAD_MS);
  return pick(soon);
}

/** When the next card becomes available (for the "come back later" screen). */
export function nextDueAt(p: Progress): number | null {
  const dues = Object.values(p.cards).map((c) => c.due);
  return dues.length ? Math.min(...dues) : null;
}

export function recordAnswer(p: Progress, id: string, state: CardState, now: number): Progress {
  const isNew = !p.cards[id];
  const today = dayKey(now);
  const prevCount = p.newIntroduced.day === today ? p.newIntroduced.count : 0;
  return {
    cards: { ...p.cards, [id]: state },
    newIntroduced: { day: today, count: isNew ? prevCount + 1 : prevCount },
  };
}

export function masteredCount(p: Progress): number {
  return Object.values(p.cards).filter((c) => c.phase === "review" && c.stability >= 21).length;
}
