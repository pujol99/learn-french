"use client";

import { useSyncExternalStore } from "react";
import { AppState, cardId, emptyState } from "@/lib/progress";
import type { CardState } from "@/lib/fsrs";
import { DECKS, vocabulary } from "@/data/vocabulary";

/** v2: three card kinds, decks, review log. */
const STORAGE_KEY = "vocab_state_v2";
const V1_KEY = "vocab_progress_v1";

let state: AppState | null = null;
const listeners = new Set<() => void>();
const SERVER_STATE = emptyState();

/**
 * v1 stored cards as "Word::fr-ca" / "Word::ca-fr" for the old 49-word list (capitalised).
 * Carry them over to the matching word in the new list; words that no longer exist are dropped.
 */
function migrateV1(): AppState | null {
  const raw = localStorage.getItem(V1_KEY);
  if (!raw) return null;
  try {
    const v1 = JSON.parse(raw) as { cards?: Record<string, CardState>; newIntroduced?: { day: string; count: number } };
    const s = emptyState();
    const byWord = new Map(vocabulary.map((i) => [i.word.toLowerCase(), i]));
    for (const [id, card] of Object.entries(v1.cards ?? {})) {
      const [word, kind] = id.split("::");
      const lower = word.toLowerCase();
      const item = byWord.get(lower) ?? byWord.get(`avoir ${lower}`); // "Faim" is now "avoir faim"
      if (item && (kind === "fr-ca" || kind === "ca-fr")) s.cards[cardId(item, kind)] = card;
    }
    if (v1.newIntroduced?.day) {
      s.log[v1.newIntroduced.day] = { reviews: 0, correct: 0, newWords: v1.newIntroduced.count };
    }
    return s;
  } catch {
    return null;
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const migrated = migrateV1();
      if (migrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated ?? emptyState();
    }
    const saved = JSON.parse(raw) as Partial<AppState>;
    const base = emptyState();
    const decks = (saved.settings?.decks ?? base.settings.decks).filter((d) => DECKS.some((x) => x.id === d));
    return {
      cards: saved.cards ?? {},
      log: saved.log ?? {},
      settings: { ...base.settings, ...saved.settings, decks },
      customWords: saved.customWords ?? [],
    };
  } catch {
    return emptyState();
  }
}

export function getState(): AppState {
  if (typeof window === "undefined") return SERVER_STATE;
  state ??= load();
  return state;
}

export function setState(update: (s: AppState) => AppState) {
  state = update(getState());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, () => SERVER_STATE);
}
