"use client";

import { useState } from "react";
import StudyView from "@/components/StudyView";
import StatsView from "@/components/StatsView";
import DecksView from "@/components/DecksView";
import MyWordsView from "@/components/MyWordsView";
import { emptyState } from "@/lib/progress";
import { setState } from "@/lib/store";

const TABS = [
  { id: "study", label: "Study" },
  { id: "stats", label: "Progress" },
  { id: "decks", label: "Decks" },
  { id: "words", label: "My words" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function App() {
  const [tab, setTab] = useState<Tab>("study");
  const [confirmReset, setConfirmReset] = useState(false);

  const reset = () => {
    if (!confirmReset) return setConfirmReset(true);
    // Keep settings and custom words; erase review history
    setState((s) => ({ ...emptyState(), settings: s.settings, customWords: s.customWords }));
    setConfirmReset(false);
    setTab("study");
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-gray-50 px-4 py-8 dark:bg-zinc-950">
      <header className="mb-6 w-full max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Vocabulaire</h1>
        <p className="text-gray-600 dark:text-zinc-400">Français ⇄ Català</p>
        <nav className="mt-4 inline-flex rounded-xl bg-white p-1 shadow-sm dark:bg-zinc-900">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                tab === t.id ? "bg-rose-600 text-white" : "text-gray-600 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      {tab === "study" && <StudyView />}
      {tab === "stats" && <StatsView />}
      {tab === "decks" && <DecksView />}
      {tab === "words" && <MyWordsView />}

      <footer className="mt-10 text-center text-xs text-gray-500">
        <button onClick={reset} onBlur={() => setConfirmReset(false)} className="underline hover:text-red-600">
          {confirmReset ? "Click again to erase all review history" : "Reset progress"}
        </button>
      </footer>
    </div>
  );
}
