"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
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

  useEffect(() => {
    function refreshDay() {
      const before = snapshot.session?.date;
      const next = hydrateClientState();
      if (next.session?.date !== before) {
        emit();
      }
    }

    refreshDay();
    window.addEventListener("focus", refreshDay);
    document.addEventListener("visibilitychange", refreshDay);
    const timer = window.setInterval(refreshDay, 30_000);

    return () => {
      window.removeEventListener("focus", refreshDay);
      document.removeEventListener("visibilitychange", refreshDay);
      window.clearInterval(timer);
    };
  }, []);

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
