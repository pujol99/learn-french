"use client";

import { useEffect, useRef, useState } from "react";
import { formatInterval, Rating, RATING_LABELS, schedule } from "@/lib/fsrs";
import { checkAnswer, isCognate, Verdict } from "@/lib/answer";
import { nextCard, nextDueAt, recordAnswer, StudyCard, summarize } from "@/lib/progress";
import { getState, setState, useAppState } from "@/lib/store";
import { genderOf, VocabularyItem } from "@/data/vocabulary";
import ProgressPanel from "@/components/ProgressPanel";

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

const KIND_LABEL = { "fr-ca": "Français → Català", "ca-fr": "Català → Français", cloze: "Complete the sentence" };

const GENDER_TEXT = { m: "text-blue-600 dark:text-blue-400", f: "text-red-600 dark:text-red-400" };

function GenderChip({ item, onColor }: { item: VocabularyItem; onColor?: boolean }) {
  const g = genderOf(item);
  if (!g) return null;
  const style = onColor
    ? "bg-white/20 text-white"
    : g === "m"
      ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
      : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";
  return <span className={`ml-2 rounded-md px-1.5 py-0.5 align-middle text-xs font-bold ${style}`}>{g === "m" ? "masc." : "fém."}</span>;
}

/** "Je ne ____ pas." with the blank at the answer's position. */
function ClozeSentence({ item }: { item: VocabularyItem }) {
  const ex = item.example!;
  const i = ex.fr.indexOf(ex.answer);
  return (
    <>
      {ex.fr.slice(0, i)}
      <span className="mx-1 inline-block min-w-16 border-b-4 border-current opacity-60">&nbsp;</span>
      {ex.fr.slice(i + ex.answer.length)}
    </>
  );
}

interface Answered {
  guess: string;
  verdict: Verdict;
}

export default function StudyView() {
  const app = useAppState();
  const [now, setNow] = useState(() => Date.now());
  const [current, setCurrent] = useState<StudyCard | null>(() => nextCard(getState(), Date.now()));
  const [guess, setGuess] = useState("");
  const [answered, setAnswered] = useState<Answered | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const kind = current?.kind;
  const answeringFrench = kind === "ca-fr" || kind === "cloze";
  const expected = !current
    ? ""
    : kind === "fr-ca"
      ? current.item.translation
      : kind === "ca-fr"
        ? current.item.word
        : current.item.example!.answer;

  // While waiting for learning cards, tick the clock so they show up when due.
  useEffect(() => {
    if (current) return;
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      setCurrent(nextCard(getState(), t));
    }, 15_000);
    return () => clearInterval(timer);
  }, [current]);

  const reveal = (typed: string) => {
    if (!current || answered) return;
    const verdict = typed.trim() ? checkAnswer(typed, expected, kind === "ca-fr") : "wrong";
    setAnswered({ guess: typed, verdict });
    setNow(Date.now());
  };

  const rate = (rating: Rating) => {
    if (!current || !answered) return;
    const t = Date.now();
    const cardState = schedule(getState().cards[current.id], rating, t);
    setState((s) => recordAnswer(s, current.id, cardState, rating, t));
    setNow(t);
    setCurrent(nextCard(getState(), t, current.id));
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

  const summary = summarize(app, now);
  const ui = answered ? VERDICT_UI[answered.verdict] : null;
  const previewInterval = (r: Rating) =>
    current ? formatInterval(schedule(app.cards[current.id], r, now).due - now) : "";

  if (!current)
    return (
      <div className="w-full max-w-md">
        <DoneScreen now={now} />
        <ProgressPanel now={now} />
      </div>
    );
  const item = current.item;
  const gender = genderOf(item);
  const cognate = !item.falseFriend && isCognate(item.word, item.translation);

  return (
    <div className="w-full max-w-md">
      <div className="mb-4 flex justify-center gap-2 text-xs font-semibold">
        <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-700 dark:bg-sky-950 dark:text-sky-300">New {summary.newCount}</span>
        <span className="rounded-full bg-red-100 px-3 py-1 text-red-700 dark:bg-red-950 dark:text-red-300">Learning {summary.learning}</span>
        <span className="rounded-full bg-green-100 px-3 py-1 text-green-700 dark:bg-green-950 dark:text-green-300">Review {summary.review}</span>
      </div>

      {/* Card */}
      <div
        className={`flex min-h-56 flex-col items-center justify-center rounded-3xl p-8 text-center shadow-xl transition-colors ${
          ui ? `${ui.color} text-white` : "border-2 border-rose-100 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        }`}
      >
        <span className={`mb-2 text-xs font-medium uppercase tracking-widest ${ui ? "text-white/80" : "text-rose-500"}`}>
          {KIND_LABEL[current.kind]}
        </span>

        {kind === "cloze" ? (
          <>
            <h2 className={`text-2xl font-bold leading-snug ${ui ? "" : "text-gray-900 dark:text-white"}`}>
              <ClozeSentence item={item} />
            </h2>
            <p className={`mt-2 text-sm ${ui ? "text-white/80" : "text-gray-500 dark:text-zinc-400"}`}>
              {item.example!.ca} <span className="italic">({item.word})</span>
            </p>
          </>
        ) : (
          <h2
            className={`text-4xl font-extrabold ${
              ui ? "" : kind === "fr-ca" && gender ? GENDER_TEXT[gender] : "text-gray-900 dark:text-white"
            }`}
          >
            {kind === "fr-ca" ? item.word : item.translation}
            {kind === "fr-ca" && <GenderChip item={item} onColor={!!ui} />}
          </h2>
        )}

        {!answered && item.falseFriend && (
          <p className="mt-3 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            ⚠ False friend — careful!
          </p>
        )}

        {answered && ui && (
          <div className="mt-5 space-y-1">
            <p className="text-sm font-medium uppercase tracking-widest text-white/80">{ui.title}</p>
            <p className="text-2xl font-bold">
              {expected}
              {kind === "ca-fr" && <GenderChip item={item} onColor />}
            </p>
            {answered.verdict !== "correct" && answered.guess.trim() && (
              <p className="text-sm text-white/80">
                You wrote: <span className="line-through">{answered.guess}</span>
              </p>
            )}
            {ui.note && kind === "ca-fr" && <p className="text-sm text-white/80">{ui.note}</p>}
            {kind === "cloze" && <p className="text-sm text-white/80">{item.example!.fr}</p>}
            {item.falseFriend && <p className="mt-2 rounded-lg bg-black/15 px-3 py-2 text-sm">⚠ {item.falseFriend}</p>}
            {cognate && kind !== "cloze" && (
              <p className="text-xs text-white/80">
                ≈ Looks like Catalan: {item.word} · {item.translation}
              </p>
            )}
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
                  ui?.suggested === r ? "ring-2 ring-gray-900 ring-offset-2 dark:ring-white dark:ring-offset-zinc-950" : ""
                }`}
              >
                <span>{RATING_LABELS[r]}</span>
                <span className="text-xs font-medium opacity-70">{previewInterval(r)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <ProgressPanel now={now} />
    </div>
  );
}

function DoneScreen({ now }: { now: number }) {
  const app = useAppState();
  const next = nextDueAt(app);
  return (
    <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl dark:bg-zinc-900">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">C&apos;est tout pour aujourd&apos;hui !</h2>
      <p className="mt-2 text-gray-600 dark:text-zinc-400">
        {next && next > now ? `Next card due in ${formatInterval(next - now)}.` : "You've reached today's limit of new words."}
      </p>
      <p className="mt-1 text-sm text-gray-500">Short daily sessions beat long cramming.</p>
    </div>
  );
}
