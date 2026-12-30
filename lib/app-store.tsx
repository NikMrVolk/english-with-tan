"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  addWordToState,
  commitSessionAnswer,
  currentSessionWordId,
  findCard,
  findWord,
  getProgressStats,
  hydrateState,
  introduceCurrentNewWord,
  isQuotaClosed,
  type ProgressStats,
} from "./app-state";
import type { AddWordResult } from "./dictionary";
import { currentToday } from "./today";
import { emptyState, loadState, saveState } from "./storage";
import type { AppState, Card, Word } from "./types";

type AppStoreValue = {
  ready: boolean;
  completed: boolean;
  state: AppState;
  today: string;
  currentWord: Word | null;
  currentCard: Card | null;
  progress: ProgressStats;
  introduceWord: () => void;
  submitAnswer: (correct: boolean, usedHint?: boolean) => void;
  addWord: (english: string, translations: string) => AddWordResult;
};

const AppStoreContext = createContext<AppStoreValue | null>(null);
const SERVER_STATE = emptyState();
const listeners = new Set<() => void>();

let snapshot: AppState = SERVER_STATE;
let hydrated = false;

function emit(): void {
  listeners.forEach((listener) => listener());
}

let dayWatchers = 0;
let dayTimer: number | null = null;

function refreshDay(): void {
  const before = snapshot.session?.date;
  const next = hydrateClientState();
  if (next.session?.date !== before) {
    emit();
  }
}

function onVisibilityChange(): void {
  if (document.visibilityState === "visible") {
    refreshDay();
  }
}

function startDayWatch(): void {
  if (dayWatchers === 0) {
    refreshDay();
    window.addEventListener("focus", refreshDay);
    document.addEventListener("visibilitychange", onVisibilityChange);
    dayTimer = window.setInterval(refreshDay, 30_000);
  }
  dayWatchers += 1;
}

function stopDayWatch(): void {
  dayWatchers -= 1;
  if (dayWatchers > 0) {
    return;
  }

  window.removeEventListener("focus", refreshDay);
  document.removeEventListener("visibilitychange", onVisibilityChange);
  if (dayTimer !== null) {
    window.clearInterval(dayTimer);
    dayTimer = null;
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  startDayWatch();
  return () => {
    listeners.delete(listener);
    stopDayWatch();
  };
}

function hydrateClientState(): AppState {
  const today = currentToday();

  if (!hydrated || snapshot.session?.date !== today) {
    snapshot = hydrateState(hydrated ? snapshot : loadState(), today);
    saveState(snapshot);
    hydrated = true;
  }

  return snapshot;
}

function getSnapshot(): AppState {
  return hydrateClientState();
}

function getServerSnapshot(): AppState {
  return SERVER_STATE;
}

function publish(next: AppState): void {
  snapshot = next;
  saveState(next);
  emit();
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = state.session !== null;
  const today = state.session?.date ?? "";

  const introduceWord = useCallback(() => {
    publish(introduceCurrentNewWord(hydrateClientState(), currentToday()));
  }, []);

  const submitAnswer = useCallback((correct: boolean, usedHint = false) => {
    publish(
      commitSessionAnswer(hydrateClientState(), correct, currentToday(), usedHint),
    );
  }, []);

  const addWord = useCallback((english: string, translations: string) => {
    const current = hydrateClientState();
    const result = addWordToState(
      current,
      english,
      translations,
      currentToday(),
    );
    if (result.ok) {
      publish(result.state);
    }
    return result;
  }, []);

  const currentWordId = currentSessionWordId(state);
  const currentWord = currentWordId ? findWord(state, currentWordId) ?? null : null;
  const currentCard = currentWordId ? findCard(state, currentWordId) ?? null : null;
  const completed = ready ? isQuotaClosed(state, today) : false;
  const progress = getProgressStats(state, today);

  const value = useMemo(
    () => ({
      ready,
      completed,
      state,
      today,
      currentWord,
      currentCard,
      progress,
      introduceWord,
      submitAnswer,
      addWord,
    }),
    [
      ready,
      completed,
      state,
      today,
      currentWord,
      currentCard,
      progress,
      introduceWord,
      submitAnswer,
      addWord,
    ],
  );

  return (
    <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
  );
}

export function useAppStore(): AppStoreValue {
  const value = useContext(AppStoreContext);
  if (!value) {
    throw new Error("useAppStore must be used within AppStoreProvider");
  }
  return value;
}

export function useQuota(): { ready: boolean; completed: boolean } {
  const { ready, completed } = useAppStore();
  return { ready, completed };
}
