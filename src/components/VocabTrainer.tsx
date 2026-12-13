"use client";

import { useEffect, useRef, useState } from "react";
import { formatInterval, Rating, RATING_LABELS, schedule } from "@/lib/fsrs";
import { checkAnswer, Verdict } from "@/lib/answer";
import {
  ALL_CARDS,
  loadProgress,
  masteredCount,
  nextCard,
  nextDueAt,
  Progress,
  recordAnswer,
  saveProgress,
  StudyCard,
  summarize,
} from "@/lib/progress";

const FRENCH_ACCENTS = ["é", "è", "ê", "ë", "à", "â", "î", "ï", "ô", "û", "ù", "ç", "œ"];

const VERDICT_UI: Record<Verdict, { title: string; note?: string; color: string; suggested: Rating }> = {
  correct: { title: "Correct !", color: "bg-green-600", suggested: 3 },
  accent: { title: "Almost — check the accents", color: "bg-amber-500", suggested: 2 },
  article: { title: "Almost — don't forget the article", note: "The article tells you the gender.", color: "bg-amber-500", suggested: 2 },
  wrong: { title: "Not quite", color: "bg-red-600", suggested: 1 },
};

const RATING_STYLE: Record<Rating, string> = {
  1: "border-red-300 text-red-700 dark:border-red-900 dark:text-red-400",
  2: "border-amber-300 text-amber-700 dark:border-amber-900 dark:text-amber-400",
  3: "border-green-300 text-green-700 dark:border-green-900 dark:text-green-400",
  4: "border-sky-300 text-sky-700 dark:border-sky-900 dark:text-sky-400",
};

interface Answered {
  guess: string;
  verdict: Verdict;
}

export default function VocabTrainer() {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [now, setNow] = useState(() => Date.now());
  const [current, setCurrent] = useState<StudyCard | null>(() => nextCard(loadProgress(), Date.now()));
  const [guess, setGuess] = useState("");
  const [answered, setAnswered] = useState<Answered | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const answeringFrench = current?.direction === "ca-fr";
  const prompt = current ? (answeringFrench ? current.item.translation : current.item.word) : "";
  const expected = current ? (answeringFrench ? current.item.word : current.item.translation) : "";

  // While waiting for learning cards, tick the clock so they show up when due.
  useEffect(() => {
    if (current) return;
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      setCurrent(nextCard(progress, t));
    }, 15_000);
    return () => clearInterval(timer);
  }, [current, progress]);

  const reveal = (typed: string) => {
    if (!current || answered) return;
    const verdict = typed.trim() ? checkAnswer(typed, expected, answeringFrench) : "wrong";
    setAnswered({ guess: typed, verdict });
    setNow(Date.now());
  };

  const rate = (rating: Rating) => {
    if (!current || !answered) return;
    const t = Date.now();
    const state = schedule(progress.cards[current.id], rating, t);
    const updated = recordAnswer(progress, current.id, state, t);
    saveProgress(updated);
    setProgress(updated);
    setNow(t);
    setCurrent(nextCard(updated, t, current.id));
    setAnswered(null);
    setGuess("");
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  // Keyboard: 1-4 to rate, Enter for the suggested rating
  useEffect(() => {
    if (!answered) return;
    const onKey = (e: KeyboardEvent) => {
      // preventDefault so the key isn't typed into the next card's input once it gets focus
      if (["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        rate(Number(e.key) as Rating);
      } else if (e.key === "Enter") {
        e.preventDefault();
        rate(VERDICT_UI[answered.verdict].suggested);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const resetProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    const empty = { cards: {}, newIntroduced: { day: "", count: 0 } };
    saveProgress(empty);
    setProgress(empty);
    setCurrent(nextCard(empty, Date.now()));
    setAnswered(null);
    setGuess("");
    setConfirmReset(false);
  };

  const summary = summarize(progress, now);
  const mastered = masteredCount(progress);
  const seen = Object.keys(progress.cards).length;
  const ui = answered ? VERDICT_UI[answered.verdict] : null;

  const previewInterval = (r: Rating) =>
    current ? formatInterval(schedule(progress.cards[current.id], r, now).due - now) : "";

  return (
    <div className="flex min-h-screen flex-col items-center bg-gray-50 px-4 py-12 dark:bg-zinc-950">
      <div className="mb-6 w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Vocabulaire</h1>
        <p className="text-gray-600 dark:text-zinc-400">Français ⇄ Català</p>
        <div className="mt-4 flex justify-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
            New {summary.newCount}
          </span>
          <span className="rounded-full bg-red-100 px-3 py-1 text-red-700 dark:bg-red-950 dark:text-red-300">
            Learning {summary.learning}
          </span>
          <span className="rounded-full bg-green-100 px-3 py-1 text-green-700 dark:bg-green-950 dark:text-green-300">
            Review {summary.review}
          </span>
        </div>
      </div>

      {current ? (
        <div className="w-full max-w-md">
          {/* Card */}
          <div
            className={`flex min-h-56 flex-col items-center justify-center rounded-3xl p-8 text-center shadow-xl transition-colors ${
              ui ? `${ui.color} text-white` : "border-2 border-rose-100 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            }`}
          >
            <span className={`mb-2 text-xs font-medium uppercase tracking-widest ${ui ? "text-white/80" : "text-rose-500"}`}>
              {current.item.category} · {answeringFrench ? "Català → Français" : "Français → Català"}
            </span>
            <h2 className={`text-4xl font-extrabold ${ui ? "" : "text-gray-900 dark:text-white"}`}>{prompt}</h2>

            {answered && ui && (
              <div className="mt-6 space-y-1">
                <p className="text-sm font-medium uppercase tracking-widest text-white/80">{ui.title}</p>
                <p className="text-2xl font-bold">{expected}</p>
                {answered.verdict !== "correct" && answered.guess.trim() && (
                  <p className="text-sm text-white/80">
                    You wrote: <span className="line-through">{answered.guess}</span>
                  </p>
                )}
                {ui.note && <p className="text-sm text-white/80">{ui.note}</p>}
              </div>
            )}
          </div>

          {!answered ? (
            <div className="mt-6 space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  reveal(guess);
                }}
                className="flex gap-2"
              >
                <input
                  ref={inputRef}
                  autoFocus
                  type="text"
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  placeholder={answeringFrench ? "En français…" : "En català…"}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-lg focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!guess.trim()}
                  className="rounded-xl bg-rose-600 px-5 py-3 font-bold text-white hover:bg-rose-700 disabled:bg-gray-300 dark:disabled:bg-zinc-800"
                >
                  Check
                </button>
              </form>
              {answeringFrench && (
                <div className="flex flex-wrap justify-center gap-2">
                  {FRENCH_ACCENTS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => {
                        setGuess((g) => g + a);
                        inputRef.current?.focus();
                      }}
                      className="h-9 w-9 rounded-lg border border-gray-200 bg-white text-lg hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    >
                      {a}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => reveal("")}
                className="mx-auto block text-sm font-medium text-gray-500 hover:text-gray-800 dark:hover:text-zinc-200"
              >
                I don&apos;t know — show me
              </button>
            </div>
          ) : (
            <div className="mt-6">
              <p className="mb-2 text-center text-xs text-gray-500">How well did you know it? (keys 1–4, Enter = suggested)</p>
              <div className="grid grid-cols-4 gap-2">
                {([1, 2, 3, 4] as Rating[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => rate(r)}
                    className={`flex flex-col items-center rounded-xl border-2 bg-white py-2 font-bold dark:bg-zinc-900 ${RATING_STYLE[r]} ${
                      ui?.suggested === r ? "ring-2 ring-offset-2 ring-gray-900 dark:ring-white dark:ring-offset-zinc-950" : ""
                    }`}
                  >
                    <span>{RATING_LABELS[r]}</span>
                    <span className="text-xs font-medium opacity-70">{previewInterval(r)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <DoneScreen progress={progress} now={now} />
      )}

      <div className="mt-10 text-center text-sm text-gray-500">
        <p>
          {seen} / {ALL_CARDS.length} cards started · {mastered} well known (3+ weeks)
        </p>
        <button onClick={resetProgress} onBlur={() => setConfirmReset(false)} className="mt-2 text-xs underline hover:text-red-600">
          {confirmReset ? "Click again to erase all progress" : "Reset progress"}
        </button>
      </div>
    </div>
  );
}

function DoneScreen({ progress, now }: { progress: Progress; now: number }) {
  const next = nextDueAt(progress);
  return (
    <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl dark:bg-zinc-900">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">C&apos;est tout pour aujourd&apos;hui !</h2>
      <p className="mt-2 text-gray-600 dark:text-zinc-400">
        {next && next > now
          ? `Next card due in ${formatInterval(next - now)}.`
          : "You've reached today's limit of new words."}
      </p>
      <p className="mt-1 text-sm text-gray-500">Short daily sessions beat long cramming.</p>
    </div>
  );
}
