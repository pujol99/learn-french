import { DECKS, vocabulary, type DeckId, type VocabularyItem } from "@/data/vocabulary";
import type { CardState } from "@/lib/fsrs";

/** fr-ca: recognise · ca-fr: produce · cloze: fill the blank in a French sentence */
export type CardKind = "fr-ca" | "ca-fr" | "cloze";

export interface StudyCard {
  id: string;
  item: VocabularyItem;
  kind: CardKind;
}

export interface DayLog {
  reviews: number;
  /** Answers rated Hard or better. */
  correct: number;
  /** Words seen for the first time (their fr-ca card). */
  newWords: number;
  /** Follow-up cards (ca-fr, cloze) seen for the first time. */
  followUps?: number;
}

export interface Settings {
  /** New words per day. */
  newPerDay: number;
  decks: DeckId[];
}

export interface AppState {
  cards: Record<string, CardState>;
  log: Record<string, DayLog>; // keyed by YYYY-MM-DD
  settings: Settings;
  customWords: VocabularyItem[];
}

/** New words per day; each word then brings a Catalan → French and a sentence card on later days. */
export const NEW_PER_DAY_OPTIONS = [3, 5, 7, 10, 15];
/** Learning cards due within this window are shown early instead of ending the session. */
const LEARN_AHEAD_MS = 20 * 60_000;
/** A card counts as "well known" once it would be remembered for 3+ weeks. */
const KNOWN_STABILITY_DAYS = 21;

export const emptyState = (): AppState => ({
  cards: {},
  log: {},
  settings: { newPerDay: 5, decks: DECKS.map((d) => d.id) },
  customWords: [],
});

// ---------- days ----------

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Adds calendar days (safe across daylight-saving changes). */
export function addDays(ts: number, n: number): number {
  const d = new Date(ts);
  d.setDate(d.getDate() + n);
  return d.getTime();
}

// ---------- cards ----------

const itemKey = (item: VocabularyItem) => (item.custom ? `custom:${item.word}` : item.word);
export const cardId = (item: VocabularyItem, kind: CardKind) => `${itemKey(item)}::${kind}`;

export const allItems = (s: AppState) => [...vocabulary, ...s.customWords];

export function cardsFor(item: VocabularyItem): StudyCard[] {
  const kinds: CardKind[] = item.example ? ["fr-ca", "ca-fr", "cloze"] : ["fr-ca", "ca-fr"];
  return kinds.map((kind) => ({ id: cardId(item, kind), item, kind }));
}

/** All cards in the decks being studied. */
function activeCards(s: AppState): StudyCard[] {
  const decks = new Set(s.settings.decks);
  return allItems(s)
    .filter((i) => decks.has(i.deck))
    .flatMap(cardsFor);
}

const PREVIOUS_KIND: Partial<Record<CardKind, CardKind>> = { "ca-fr": "fr-ca", cloze: "ca-fr" };

/** Items in a fixed study order: decks interleaved (1st of each deck, 2nd of each deck…). */
function studyOrder(s: AppState): VocabularyItem[] {
  const decks = new Set(s.settings.decks);
  const position = new Map<DeckId, number>();
  return allItems(s)
    .filter((i) => decks.has(i.deck))
    .map((item) => {
      const n = position.get(item.deck) ?? 0;
      position.set(item.deck, n + 1);
      return { item, n, deck: DECKS.findIndex((d) => d.id === item.deck) };
    })
    .sort((a, b) => a.n - b.n || a.deck - b.deck)
    .map((x) => x.item);
}

/**
 * Cards never seen. A word's cards unlock one per day — recognise (fr-ca), then produce
 * (ca-fr), then use it in a sentence (cloze) — so they are spaced instead of giving each
 * other away. Follow-ups (ca-fr, cloze of words already started) come first and don't count
 * against the new-word limit; they have their own (see followUpsLeftToday).
 */
function unseenCards(s: AppState, now: number): { followUps: StudyCard[]; newWords: StudyCard[] } {
  const today = startOfDay(now);
  const followUps: StudyCard[] = [];
  const newWords: StudyCard[] = [];
  for (const item of studyOrder(s)) {
    for (const c of cardsFor(item)) {
      if (s.cards[c.id]) continue;
      const prev = PREVIOUS_KIND[c.kind];
      if (!prev) newWords.push(c);
      else {
        const before = s.cards[cardId(item, prev)];
        if (before && before.lastReview < today) followUps.push(c);
      }
      break; // later kinds of this word can't be unlocked yet
    }
  }
  return { followUps, newWords };
}

export function newWordsLeftToday(s: AppState, now: number): number {
  const used = s.log[dayKey(now)]?.newWords ?? 0;
  return Math.max(0, s.settings.newPerDay - used);
}

/** Follow-ups are capped too (2 per new word: its ca-fr and cloze), so a backlog can't pile up. */
export function followUpsLeftToday(s: AppState, now: number): number {
  const used = s.log[dayKey(now)]?.followUps ?? 0;
  return Math.max(0, 2 * s.settings.newPerDay - used);
}

export interface QueueSummary {
  learning: number;
  review: number;
  newCount: number;
}

export function summarize(s: AppState, now: number): QueueSummary {
  const endOfToday = addDays(startOfDay(now), 1);
  let learning = 0;
  let review = 0;
  for (const c of activeCards(s)) {
    const st = s.cards[c.id];
    if (!st) continue;
    if (st.phase === "review" ? st.due < endOfToday : st.due <= now + LEARN_AHEAD_MS) {
      if (st.phase === "review") review++;
      else learning++;
    }
  }
  const { followUps, newWords } = unseenCards(s, now);
  const newCount = Math.min(followUpsLeftToday(s, now), followUps.length) + Math.min(newWordsLeftToday(s, now), newWords.length);
  return { learning, review, newCount };
}

/** Pick the next card to study, or null when the session is done. */
export function nextCard(s: AppState, now: number, excludeId?: string): StudyCard | null {
  const started = activeCards(s).filter((c) => s.cards[c.id]);
  const endOfToday = addDays(startOfDay(now), 1);
  const pick = (candidates: StudyCard[]) => {
    const sorted = candidates.sort((a, b) => s.cards[a.id].due - s.cards[b.id].due);
    return sorted.find((c) => c.id !== excludeId) ?? sorted[0] ?? null;
  };
  const learning = started.filter((c) => s.cards[c.id].phase !== "review");

  // 1. Learning cards due now, 2. reviews due today, 3. new cards, 4. learning cards coming up soon
  const first =
    pick(learning.filter((c) => s.cards[c.id].due <= now)) ??
    pick(started.filter((c) => s.cards[c.id].phase === "review" && s.cards[c.id].due < endOfToday));
  if (first) return first;
  const { followUps, newWords } = unseenCards(s, now);
  if (followUps.length && followUpsLeftToday(s, now) > 0) return followUps[0];
  if (newWords.length && newWordsLeftToday(s, now) > 0) return newWords[0];
  return pick(learning.filter((c) => s.cards[c.id].due <= now + LEARN_AHEAD_MS));
}

/** When the next card in the studied decks becomes available. */
export function nextDueAt(s: AppState): number | null {
  const dues = activeCards(s)
    .map((c) => s.cards[c.id]?.due)
    .filter((d): d is number => d !== undefined);
  return dues.length ? Math.min(...dues) : null;
}

export function recordAnswer(s: AppState, id: string, state: CardState, rating: number, now: number): AppState {
  const day = dayKey(now);
  const prev = s.log[day] ?? { reviews: 0, correct: 0, newWords: 0 };
  return {
    ...s,
    cards: { ...s.cards, [id]: state },
    log: {
      ...s.log,
      [day]: {
        reviews: prev.reviews + 1,
        correct: prev.correct + (rating > 1 ? 1 : 0),
        newWords: (prev.newWords ?? 0) + (!s.cards[id] && id.endsWith("::fr-ca") ? 1 : 0),
        followUps: (prev.followUps ?? 0) + (!s.cards[id] && !id.endsWith("::fr-ca") ? 1 : 0),
      },
    },
  };
}

// ---------- stats ----------

/** Consecutive days with at least one review, ending today (or yesterday if today has none yet). */
export function streak(s: AppState, now: number): number {
  let day = startOfDay(now);
  if (!s.log[dayKey(day)]?.reviews) day = addDays(day, -1);
  let n = 0;
  while (s.log[dayKey(day)]?.reviews) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

/** Share of answers rated Hard or better over the last `days` days, or null with no reviews. */
export function retention(s: AppState, now: number, days = 30): number | null {
  let reviews = 0;
  let correct = 0;
  for (let i = 0; i < days; i++) {
    const l = s.log[dayKey(addDays(now, -i))];
    if (l) {
      reviews += l.reviews;
      correct += l.correct;
    }
  }
  return reviews ? correct / reviews : null;
}

/** Reviews due on each of the next `days` days (today includes anything overdue). */
export function forecast(s: AppState, now: number, days = 7): { day: number; count: number }[] {
  const start = startOfDay(now);
  const out = Array.from({ length: days }, (_, i) => ({ day: addDays(start, i), count: 0 }));
  for (const c of activeCards(s)) {
    const st = s.cards[c.id];
    if (!st) continue;
    const idx = out.findIndex((_, i) => st.due < (out[i + 1]?.day ?? addDays(start, days)));
    if (idx >= 0) out[idx].count++;
  }
  return out;
}

export interface DeckProgress {
  total: number;
  started: number;
  known: number;
}

export function deckProgress(s: AppState, deck: DeckId): DeckProgress {
  const cards = allItems(s)
    .filter((i) => i.deck === deck)
    .flatMap(cardsFor);
  let started = 0;
  let known = 0;
  for (const c of cards) {
    const st = s.cards[c.id];
    if (!st) continue;
    started++;
    if (st.phase === "review" && st.stability >= KNOWN_STABILITY_DAYS) known++;
  }
  return { total: cards.length, started, known };
}

export function totals(s: AppState): DeckProgress {
  return DECKS.map((d) => deckProgress(s, d.id)).reduce(
    (a, b) => ({ total: a.total + b.total, started: a.started + b.started, known: a.known + b.known }),
    { total: 0, started: 0, known: 0 },
  );
}

// ---------- motivation (study panel) ----------

/** Cards answered today vs. still to do today (due reviews, learning steps, new cards). */
export function todayGoal(s: AppState, now: number): { done: number; remaining: number } {
  const q = summarize(s, now);
  return { done: s.log[dayKey(now)]?.reviews ?? 0, remaining: q.learning + q.review + q.newCount };
}

/** Days with reviews among the last 7 (oldest first, today last). */
export function lastSevenDays(s: AppState, now: number): { day: number; studied: boolean }[] {
  const today = startOfDay(now);
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    return { day, studied: (s.log[dayKey(day)]?.reviews ?? 0) > 0 };
  });
}

/**
 * Words started (first card seen), per day over the last `days` days. Counted back from today's
 * total using each day's new words, so it also works for progress from before the log existed.
 */
export function wordsLearnedSeries(s: AppState, now: number, days = 30): { day: number; words: number }[] {
  const total = allItems(s).filter((i) => s.cards[cardId(i, "fr-ca")]).length;
  const today = startOfDay(now);
  const out: { day: number; words: number }[] = [];
  let words = total;
  for (let i = 0; i < days; i++) {
    const day = addDays(today, -i);
    out.push({ day, words: Math.max(0, words) });
    words -= s.log[dayKey(day)]?.newWords ?? 0;
  }
  return out.reverse();
}
