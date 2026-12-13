"use client";

import { useState } from "react";
import { lastSevenDays, streak, todayGoal, wordsLearnedSeries } from "@/lib/progress";
import { useAppState } from "@/lib/store";

const fmtDay = (ts: number, opts: Intl.DateTimeFormatOptions) => new Date(ts).toLocaleDateString("fr-FR", opts);

/** Today's goal: fills up as you answer cards. */
function GoalBar({ done, remaining }: { done: number; remaining: number }) {
  const total = done + remaining;
  const complete = remaining === 0 && done > 0;
  const pct = total ? (done / total) * 100 : 0;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span className="font-semibold text-gray-900 dark:text-white">{complete ? "Done for today ✓" : "Today"}</span>
        <span className="text-gray-500 dark:text-zinc-400">
          {complete ? `${done} cards — bravo !` : total ? `${done} / ${total} · ${remaining} to go` : "Nothing due"}
        </span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-zinc-800"
        role="progressbar"
        aria-valuenow={done}
        aria-valuemax={total}
        aria-label="Cards done today"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${complete ? "bg-green-600 dark:bg-green-500" : "bg-rose-600 dark:bg-rose-400"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/** Streak number plus the last 7 days as dots: the chain you don't want to break. */
function Streak({ days, count }: { days: { day: number; studied: boolean }[]; count: number }) {
  const todayDone = days[6].studied;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-zinc-400">Streak</p>
      <p className="text-2xl font-extrabold text-gray-900 dark:text-white">
        {count} {count === 1 ? "day" : "days"} {count >= 3 && "🔥"}
      </p>
      <div className="mt-2 flex gap-1.5">
        {days.map((d, i) => (
          <div key={d.day} className="flex flex-col items-center gap-1" title={`${fmtDay(d.day, { weekday: "long" })}: ${d.studied ? "studied" : "no study"}`}>
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                d.studied
                  ? "bg-rose-600 text-white dark:bg-rose-400 dark:text-zinc-950"
                  : i === 6
                    ? "border-2 border-dashed border-rose-400 dark:border-rose-500"
                    : "bg-gray-100 dark:bg-zinc-800"
              }`}
            >
              {d.studied ? "✓" : ""}
            </span>
            <span className="text-[10px] text-gray-500 dark:text-zinc-400">{i === 6 ? "today" : fmtDay(d.day, { weekday: "narrow" })}</span>
          </div>
        ))}
      </div>
      {!todayDone && <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">Answer one card to keep it going.</p>}
    </div>
  );
}

/** Words learned, cumulative over 30 days: a single rising line with a hover readout. */
function WordsLearned({ series }: { series: { day: number; words: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 200;
  const H = 56;
  const last = series[series.length - 1].words;
  const weekAgo = series[Math.max(0, series.length - 8)].words;
  const min = Math.min(...series.map((p) => p.words));
  const max = Math.max(...series.map((p) => p.words), min + 1);
  const x = (i: number) => (i / (series.length - 1)) * W;
  const y = (v: number) => H - 4 - ((v - min) / (max - min)) * (H - 8);
  const line = series.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.words).toFixed(1)}`).join(" ");
  const shown = hover ?? series.length - 1;

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-zinc-400">Words learned</p>
      <p className="text-2xl font-extrabold text-gray-900 dark:text-white">
        {last}
        {last - weekAgo > 0 && <span className="ml-2 text-sm font-semibold text-green-600 dark:text-green-400">+{last - weekAgo} this week</span>}
      </p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 h-14 w-full overflow-visible"
        role="img"
        aria-label={`Words learned over the last 30 days, from ${series[0].words} to ${last}`}
        onMouseLeave={() => setHover(null)}
      >
        <path d={`${line} L${W},${H} L0,${H} Z`} className="fill-rose-100 dark:fill-rose-950" />
        <path d={line} className="fill-none stroke-rose-600 dark:stroke-rose-400" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={0} y2={H} className="stroke-gray-300 dark:stroke-zinc-600" strokeWidth={1} vectorEffect="non-scaling-stroke" />}
        <circle cx={x(shown)} cy={y(series[shown].words)} r={4} className="fill-rose-600 stroke-white dark:fill-rose-400 dark:stroke-zinc-900" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        {/* Hit targets wider than the line: one column per day */}
        {series.map((p, i) => (
          <rect key={p.day} x={x(i) - W / series.length / 2} y={0} width={W / series.length} height={H} fill="transparent" onMouseEnter={() => setHover(i)} />
        ))}
      </svg>
      <p className="text-xs text-gray-500 dark:text-zinc-400">
        {hover === null ? "Last 30 days" : `${fmtDay(series[hover].day, { day: "numeric", month: "short" })}: ${series[hover].words} words`}
      </p>
    </div>
  );
}

/** Shown under the study card on wide screens; the Progress tab has the full picture. */
export default function ProgressPanel({ now }: { now: number }) {
  const app = useAppState();
  return (
    <section className="mt-8 hidden w-full max-w-md space-y-5 rounded-2xl bg-white p-5 shadow-sm md:block dark:bg-zinc-900" aria-label="Your progress">
      <GoalBar {...todayGoal(app, now)} />
      <div className="grid grid-cols-2 gap-5">
        <Streak days={lastSevenDays(app, now)} count={streak(app, now)} />
        <WordsLearned series={wordsLearnedSeries(app, now)} />
      </div>
    </section>
  );
}
