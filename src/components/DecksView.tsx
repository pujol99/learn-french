"use client";

import { DECKS, DeckId } from "@/data/vocabulary";
import { deckProgress, NEW_PER_DAY_OPTIONS } from "@/lib/progress";
import { setState, useAppState } from "@/lib/store";

export default function DecksView() {
  const app = useAppState();
  const enabled = new Set(app.settings.decks);

  const toggle = (id: DeckId) =>
    setState((s) => {
      const decks = s.settings.decks.includes(id) ? s.settings.decks.filter((d) => d !== id) : [...s.settings.decks, id];
      return { ...s, settings: { ...s.settings, decks } };
    });

  const setNewPerDay = (n: number) => setState((s) => ({ ...s, settings: { ...s.settings, newPerDay: n } }));

  return (
    <div className="w-full max-w-2xl space-y-4">
      <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-zinc-900">
        <h2 className="text-sm font-bold text-gray-900 dark:text-white">New words per day</h2>
        <p className="mb-3 text-xs text-gray-500 dark:text-zinc-400">
          Each word also brings a Català → Français card and a sentence card on the following days, plus reviews. 5 words a day is roughly 10–15 minutes of daily study.
        </p>
        <div className="flex gap-2">
          {NEW_PER_DAY_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => setNewPerDay(n)}
              aria-pressed={app.settings.newPerDay === n}
              className={`rounded-lg border px-4 py-2 text-sm font-bold ${
                app.settings.newPerDay === n
                  ? "border-rose-600 bg-rose-600 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-zinc-900">
        <h2 className="text-sm font-bold text-gray-900 dark:text-white">Decks to study</h2>
        <p className="mb-3 text-xs text-gray-500 dark:text-zinc-400">
          New words alternate between the decks you pick. Turning a deck off pauses its reviews too; progress is kept.
        </p>
        <ul className="divide-y divide-gray-100 dark:divide-zinc-800">
          {DECKS.map((d) => {
            const p = deckProgress(app, d.id);
            const on = enabled.has(d.id);
            return (
              <li key={d.id}>
                <label className="flex cursor-pointer items-center gap-3 py-3">
                  <input type="checkbox" checked={on} onChange={() => toggle(d.id)} className="h-5 w-5 accent-rose-600" />
                  <div className="flex-1">
                    <p className={`font-medium ${on ? "text-gray-900 dark:text-white" : "text-gray-400 dark:text-zinc-500"}`}>{d.title}</p>
                    <p className="text-xs text-gray-500 dark:text-zinc-400">{d.description}</p>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-zinc-400">
                    {p.total ? `${p.started} / ${p.total} cards` : "empty"}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
