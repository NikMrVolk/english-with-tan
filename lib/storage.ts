import type { AppState, DaySession, Settings } from "./types";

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readSession(value: unknown): DaySession | null {
  if (!isRecord(value)) {
    return null;
  }

  if (
    typeof value.date !== "string" ||
    !Array.isArray(value.queue) ||
    !Array.isArray(value.done) ||
    typeof value.completed !== "boolean"
  ) {
    return null;
  }

  return {
    date: value.date,
    queue: value.queue.filter((item): item is string => typeof item === "string"),
    done: value.done.filter((item): item is string => typeof item === "string"),
    completed: value.completed,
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
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) {
      return emptyState();
    }

    const settings = isRecord(parsed.settings)
      ? parsed.settings
      : DEFAULT_SETTINGS;
    const newWordsPerDay =
      typeof settings.newWordsPerDay === "number"
        ? settings.newWordsPerDay
        : DEFAULT_SETTINGS.newWordsPerDay;

    return {
      words: Array.isArray(parsed.words) ? (parsed.words as AppState["words"]) : [],
      cards: Array.isArray(parsed.cards) ? (parsed.cards as AppState["cards"]) : [],
      session: readSession(parsed.session),
      settings: { newWordsPerDay },
    };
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
