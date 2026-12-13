"use client";

import { useState } from "react";
import { DECKS } from "@/data/vocabulary";
import { addDays, dayKey, deckProgress, forecast, retention, startOfDay, streak, totals } from "@/lib/progress";
import { useAppState } from "@/lib/store";

const fmtDay = (ts: number, opts: Intl.DateTimeFormatOptions) => new Date(ts).toLocaleDateString("fr-FR", opts);

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-zinc-900">
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-zinc-400">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-gray-900 dark:text-white">{value}</p>
      {hint && <p className="text-xs text-gray-500 dark:text-zinc-400">{hint}</p>}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-zinc-900">
      <h2 className="mb-4 text-sm font-bold text-gray-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

/** Next 7 days of reviews: one series, one hue, value on hover and as a label above each bar. */
function Forecast({ data }: { data: { day: number; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div>
      <div className="flex h-32 items-end gap-2 border-b border-gray-200 dark:border-zinc-700" role="img" aria-label="Reviews due over the next 7 days">
        {data.map((d, i) => (
          <div key={d.day} className="group relative flex h-full flex-1 flex-col items-center justify-end" title={`${fmtDay(d.day, { weekday: "long", day: "numeric", month: "short" })}: ${d.count} reviews`}>
            <span className="mb-1 text-xs font-medium text-gray-600 dark:text-zinc-300">{d.count || ""}</span>
            <div
              className={`w-full max-w-10 rounded-t ${i === 0 ? "bg-rose-600 dark:bg-rose-400" : "bg-rose-400 dark:bg-rose-500"} group-hover:opacity-80`}
              style={{ height: `${(d.count / max) * 80}%`, minHeight: d.count ? 4 : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-2">
        {data.map((d, i) => (
          <span key={d.day} className="flex-1 text-center text-xs text-gray-500 dark:text-zinc-400">
            {i === 0 ? "Today" : fmtDay(d.day, { weekday: "short" })}
          </span>
        ))}
      </div>
    </div>
  );
}

const HEAT_STEPS = [
  "bg-gray-100 dark:bg-zinc-800",
  "bg-rose-200 dark:bg-rose-900",
  "bg-rose-300 dark:bg-rose-700",
  "bg-rose-500 dark:bg-rose-500",
  "bg-rose-700 dark:bg-rose-300",
];
const heatStep = (n: number) => (n === 0 ? 0 : n < 10 ? 1 : n < 25 ? 2 : n < 50 ? 3 : 4);
const HEAT_LEGEND = ["0", "1–9", "10–24", "25–49", "50+"];

/** Last 16 weeks of reviews, one column per week (Mon–Sun). Sequential single hue. */
function Heatmap({ log, now }: { log: Record<string, { reviews: number }>; now: number }) {
  const today = startOfDay(now);
  const mondayOffset = (new Date(today).getDay() + 6) % 7;
  const firstMonday = addDays(today, -mondayOffset - 7 * 15);
  const weeks = Array.from({ length: 16 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(firstMonday, w * 7 + d)));
  return (
    <div>
      <div className="flex gap-1 overflow-x-auto" role="img" aria-label="Reviews per day over the last 16 weeks">
        {weeks.map((week) => (
          <div key={week[0]} className="flex flex-col gap-1">
            {week.map((day) => {
              const n = log[dayKey(day)]?.reviews ?? 0;
              return day > today ? (
                <div key={day} className="h-3.5 w-3.5" />
              ) : (
                <div
                  key={day}
                  title={`${fmtDay(day, { weekday: "short", day: "numeric", month: "short" })}: ${n} reviews`}
                  className={`h-3.5 w-3.5 rounded-sm ${HEAT_STEPS[heatStep(n)]} ${day === today ? "ring-1 ring-gray-900 dark:ring-white" : ""}`}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-1 text-xs text-gray-500 dark:text-zinc-400">
        <span className="mr-1">Reviews / day:</span>
        {HEAT_STEPS.map((c, i) => (
          <span key={c} className="flex items-center gap-1 pr-2">
            <span className={`inline-block h-3 w-3 rounded-sm ${c}`} />
            {HEAT_LEGEND[i]}
          </span>
        ))}
      </div>
    </div>
  );
}

function DeckBar({ total, started, known }: { total: number; started: number; known: number }) {
  return (
    <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-gray-100 dark:bg-zinc-800">
      {known > 0 && <div className="rounded-full bg-rose-700 dark:bg-rose-300" style={{ width: `${(known / total) * 100}%` }} />}
      {started - known > 0 && <div className="rounded-full bg-rose-300 dark:bg-rose-700" style={{ width: `${((started - known) / total) * 100}%` }} />}
    </div>
  );
}

export default function StatsView() {
  const app = useAppState();
  const [now] = useState(() => Date.now());
  const s = streak(app, now);
  const r = retention(app, now);
  const today = app.log[dayKey(now)];
  const all = totals(app);
  const decks = DECKS.map((d) => ({ ...d, ...deckProgress(app, d.id) })).filter((d) => d.total > 0);

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Streak" value={`${s} ${s === 1 ? "day" : "days"}`} hint={today?.reviews ? "Studied today ✓" : "Study today to keep it"} />
        <Tile label="Today" value={String(today?.reviews ?? 0)} hint={`reviews · ${today?.newWords ?? 0} new words`} />
        <Tile label="Retention" value={r === null ? "—" : `${Math.round(r * 100)}%`} hint="last 30 days" />
        <Tile label="Well known" value={String(all.known)} hint={`of ${all.started} started · ${all.total} cards`} />
      </div>

      <Section title="Reviews due — next 7 days">
        <Forecast data={forecast(app, now)} />
      </Section>

      <Section title="Activity">
        <Heatmap log={app.log} now={now} />
      </Section>

      <Section title="Progress by deck">
        <div className="mb-3 flex gap-4 text-xs text-gray-500 dark:text-zinc-400">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-rose-700 dark:bg-rose-300" /> Well known (3+ weeks)
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-rose-300 dark:bg-rose-700" /> Learning
          </span>
        </div>
        <ul className="space-y-3">
          {decks.map((d) => (
            <li key={d.id} title={`${d.title}: ${d.known} well known, ${d.started - d.known} learning, ${d.total - d.started} not started`}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-gray-900 dark:text-white">{d.title}</span>
                <span className="text-gray-500 dark:text-zinc-400">
                  {d.known} / {d.started} / {d.total}
                </span>
              </div>
              <DeckBar {...d} />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-gray-500 dark:text-zinc-400">Numbers: well known / started / total cards (each word has up to 3 cards).</p>
      </Section>
    </div>
  );
}
