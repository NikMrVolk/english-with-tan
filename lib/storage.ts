import type { AppState, Settings } from "./types";

export const STORAGE_KEY = "english-force:v1";

export const DEFAULT_SETTINGS: Settings = {
  newWordsPerDay: 10,
};

export function emptyState(): AppState {
  return {
    words: [],
    cards: [],
    session: null,
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadState(): AppState {
  if (typeof window === "undefined") {
    return emptyState();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return emptyState();
  }

  try {
    return JSON.parse(raw) as AppState;
  } catch {
    return emptyState();
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
