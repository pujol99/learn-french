"use client";

import { useState } from "react";
import { vocabulary, VocabularyItem } from "@/data/vocabulary";
import { cardsFor } from "@/lib/progress";
import { setState, useAppState } from "@/lib/store";

const input =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white";

/** The word as it appears in a sentence: "la maison" -> "maison", "l'eau" -> "eau". */
const bare = (word: string) => word.split("/")[0].trim().replace(/^(?:(?:le|la|les|un|une|des)\s+|l')/i, "");

export default function MyWordsView() {
  const app = useAppState();
  const [fr, setFr] = useState("");
  const [ca, setCa] = useState("");
  const [exFr, setExFr] = useState("");
  const [exCa, setExCa] = useState("");
  const [error, setError] = useState("");

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const word = fr.trim();
    const translation = ca.trim();
    if (!word || !translation) return;
    const lower = word.toLowerCase();
    if (app.customWords.some((w) => w.word.toLowerCase() === lower)) return setError("You already added this word.");
    const builtIn = vocabulary.find((w) => w.word.toLowerCase() === lower);
    if (builtIn) return setError(`"${builtIn.word}" is already in the ${builtIn.deck} deck.`);

    const item: VocabularyItem = { word, translation, deck: "custom", custom: true };
    const sentence = exFr.trim();
    if (sentence) {
      // Blank out the word in the sentence (case-insensitive) for a fill-in-the-blank card
      const target = bare(word);
      const at = sentence.toLowerCase().indexOf(target.toLowerCase());
      if (at < 0) return setError(`The example sentence must contain "${target}".`);
      item.example = { fr: sentence, ca: exCa.trim(), answer: sentence.slice(at, at + target.length) };
    }
    setState((s) => ({ ...s, customWords: [...s.customWords, item] }));
    setFr("");
    setCa("");
    setExFr("");
    setExCa("");
    setError("");
  };

  const remove = (item: VocabularyItem) =>
    setState((s) => {
      const cards = { ...s.cards };
      for (const c of cardsFor(item)) delete cards[c.id];
      return { ...s, cards, customWords: s.customWords.filter((w) => w !== item) };
    });

  return (
    <div className="w-full max-w-2xl space-y-4">
      <form onSubmit={add} className="space-y-3 rounded-2xl bg-white p-5 shadow-sm dark:bg-zinc-900">
        <h2 className="text-sm font-bold text-gray-900 dark:text-white">Add a word</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-gray-600 dark:text-zinc-400">
            French (with article for nouns)
            <input className={input} value={fr} onChange={(e) => setFr(e.target.value)} placeholder="la bibliothèque" required />
          </label>
          <label className="text-xs font-medium text-gray-600 dark:text-zinc-400">
            Català
            <input className={input} value={ca} onChange={(e) => setCa(e.target.value)} placeholder="la biblioteca" required />
          </label>
          <label className="text-xs font-medium text-gray-600 dark:text-zinc-400">
            Example sentence in French (optional)
            <input className={input} value={exFr} onChange={(e) => setExFr(e.target.value)} placeholder="Je vais à la bibliothèque." />
          </label>
          <label className="text-xs font-medium text-gray-600 dark:text-zinc-400">
            Sentence in Catalan (optional)
            <input className={input} value={exCa} onChange={(e) => setExCa(e.target.value)} placeholder="Vaig a la biblioteca." />
          </label>
        </div>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <p className="text-xs text-gray-500 dark:text-zinc-400">
          Use “/” for alternatives (“heureux / heureuse”). With an example sentence you also get a fill-in-the-blank card.
        </p>
        <button type="submit" className="rounded-xl bg-rose-600 px-5 py-2 font-bold text-white hover:bg-rose-700">
          Add
        </button>
      </form>

      <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-zinc-900">
        <h2 className="mb-3 text-sm font-bold text-gray-900 dark:text-white">My words ({app.customWords.length})</h2>
        {app.customWords.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-zinc-400">No words yet. They appear in the “My words” deck.</p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-zinc-800">
            {app.customWords.map((w) => (
              <li key={w.word} className="flex items-center justify-between py-2 text-sm">
                <span className="text-gray-900 dark:text-white">
                  <strong>{w.word}</strong> — {w.translation}
                  {w.example && <span className="block text-xs text-gray-500 dark:text-zinc-400">{w.example.fr}</span>}
                </span>
                <button onClick={() => remove(w)} className="text-xs text-gray-500 underline hover:text-red-600">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
