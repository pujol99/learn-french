/**
 * Minimal FSRS-5 scheduler (Free Spaced Repetition Scheduler).
 * Formulas and default weights from https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm
 *
 * Memory model: each card has a Stability S (days until recall probability drops to 90%)
 * and a Difficulty D (1..10). Ratings update both, and the next interval is chosen so that
 * predicted recall at review time equals the desired retention.
 */

export type Rating = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy
export const RATING_LABELS: Record<Rating, string> = { 1: "Again", 2: "Hard", 3: "Good", 4: "Easy" };

export type CardPhase = "learning" | "review" | "relearning";

export interface CardState {
  phase: CardPhase;
  due: number; // epoch ms
  stability: number; // days
  difficulty: number; // 1..10
  lastReview: number; // epoch ms
  reps: number;
  lapses: number;
}

const W = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925,
  1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621,
];
const DECAY = -0.5;
const FACTOR = 19 / 81; // makes R(S, S) = 0.9
const DESIRED_RETENTION = 0.9;
const MAX_INTERVAL_DAYS = 36500;

const MINUTE = 60_000;
export const DAY = 86_400_000;

/** Short in-session steps for new / lapsed cards. */
const STEP_AGAIN = 1 * MINUTE;
const STEP_HARD = 5 * MINUTE;
const STEP_GOOD = 10 * MINUTE;

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function retrievability(elapsedDays: number, stability: number): number {
  return Math.pow(1 + (FACTOR * elapsedDays) / stability, DECAY);
}

function intervalDays(stability: number): number {
  const raw = (stability / FACTOR) * (Math.pow(DESIRED_RETENTION, 1 / DECAY) - 1);
  return clamp(Math.round(raw), 1, MAX_INTERVAL_DAYS);
}

const initStability = (g: Rating) => Math.max(W[g - 1], 0.1);
const initDifficulty = (g: Rating) => clamp(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10);

function nextDifficulty(d: number, g: Rating): number {
  const delta = -W[6] * (g - 3);
  const damped = d + (delta * (10 - d)) / 9;
  const reverted = W[7] * initDifficulty(4) + (1 - W[7]) * damped;
  return clamp(reverted, 1, 10);
}

function recallStability(d: number, s: number, r: number, g: Rating): number {
  const hardPenalty = g === 2 ? W[15] : 1;
  const easyBonus = g === 4 ? W[16] : 1;
  return (
    s *
    (1 +
      Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * hardPenalty * easyBonus)
  );
}

function forgetStability(d: number, s: number, r: number): number {
  const sf = W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r));
  return Math.min(sf, s);
}

/** Same-day review (e.g. during learning steps). */
const shortTermStability = (s: number, g: Rating) => s * Math.exp(W[17] * (g - 3 + W[18]));

/** Schedule a card after answering it with rating g. `card` is undefined for a brand-new card. */
export function schedule(card: CardState | undefined, g: Rating, now: number): CardState {
  // First time seen
  if (!card) {
    const s = initStability(g);
    const d = initDifficulty(g);
    const base = { stability: s, difficulty: d, lastReview: now, reps: 1, lapses: 0 };
    if (g === 4) return { ...base, phase: "review", due: now + intervalDays(s) * DAY };
    const step = g === 1 ? STEP_AGAIN : g === 2 ? STEP_HARD : STEP_GOOD;
    return { ...base, phase: "learning", due: now + step };
  }

  const elapsedDays = Math.max(0, (now - card.lastReview) / DAY);
  const d = nextDifficulty(card.difficulty, g);
  const reps = card.reps + 1;

  // In-session learning / relearning steps
  if (card.phase !== "review") {
    const s = shortTermStability(card.stability, g);
    const base = { stability: s, difficulty: d, lastReview: now, reps, lapses: card.lapses };
    if (g === 1) return { ...base, phase: card.phase, due: now + STEP_AGAIN };
    if (g === 2) return { ...base, phase: card.phase, due: now + STEP_HARD };
    return { ...base, phase: "review", due: now + intervalDays(s) * DAY };
  }

  // Review
  const r = retrievability(elapsedDays, card.stability);
  if (g === 1) {
    const s = forgetStability(card.difficulty, card.stability, r);
    return {
      phase: "relearning",
      due: now + STEP_GOOD,
      stability: s,
      difficulty: d,
      lastReview: now,
      reps,
      lapses: card.lapses + 1,
    };
  }
  const s = elapsedDays < 1
    ? shortTermStability(card.stability, g)
    : recallStability(card.difficulty, card.stability, r, g);
  return { phase: "review", due: now + intervalDays(s) * DAY, stability: s, difficulty: d, lastReview: now, reps, lapses: card.lapses };
}

/** Human-readable preview of when a card would come back, e.g. "10m", "3d", "2mo". */
export function formatInterval(ms: number): string {
  const min = Math.round(ms / MINUTE);
  if (min < 60) return `${Math.max(1, min)}m`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(ms / DAY);
  if (d < 30) return `${d}d`;
  if (d < 365) return `${Math.round(d / 30)}mo`;
  return `${(d / 365).toFixed(1)}y`;
}
