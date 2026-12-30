import { addWord, ensureStarterWords, type AddWordResult } from "./dictionary";
import {
  applyAnswer,
  buildTodayQueue,
  createNewCard,
} from "./schedule";
import { applySessionAnswer, currentWordId } from "./session-queue";
import { DEFAULT_SETTINGS } from "./storage";
import type { AppState, Card, DaySession, Word } from "./types";

export type ProgressStats = {
  quotaClosed: boolean;
  correctToday: number;
  debt: number;
  newCount: number;
  learningCount: number;
  reviewCount: number;
};

export function ensureCards(
  words: Word[],
  cards: Card[],
  today: string,
): Card[] {
  const known = new Set(cards.map((card) => card.wordId));
  const next = [...cards];

  for (const word of words) {
    if (!known.has(word.id)) {
      next.push(createNewCard(word.id, today));
    }
  }

  return next;
}

export function startDaySession(
  cards: Card[],
  words: Word[],
  settings: AppState["settings"],
  today: string,
): DaySession {
  const queue = buildTodayQueue(cards, words, settings, today);
  return {
    date: today,
    queue,
    done: [],
    completed: queue.length === 0,
  };
}

export function hydrateState(raw: AppState, today: string): AppState {
  const words = ensureStarterWords(raw.words);
  const settings = raw.settings ?? { ...DEFAULT_SETTINGS };
  const cards = ensureCards(words, raw.cards ?? [], today);
  const session =
    raw.session && raw.session.date === today
      ? {
          ...raw.session,
          completed: raw.session.completed || raw.session.queue.length === 0,
        }
      : startDaySession(cards, words, settings, today);

  return { words, cards, session, settings };
}

export function isQuotaClosed(state: AppState, today: string): boolean {
  return Boolean(
    state.session && state.session.date === today && state.session.completed,
  );
}

export function findWord(state: AppState, wordId: string): Word | undefined {
  return state.words.find((word) => word.id === wordId);
}

export function findCard(state: AppState, wordId: string): Card | undefined {
  return state.cards.find((card) => card.wordId === wordId);
}

export function currentSessionWordId(state: AppState): string | null {
  if (!state.session || state.session.completed) {
    return null;
  }

  return currentWordId(state.session);
}

export function introduceCurrentNewWord(
  state: AppState,
  today: string,
): AppState {
  const session = state.session;
  const wordId = currentSessionWordId(state);
  if (!session || !wordId) {
    return state;
  }

  const card = findCard(state, wordId);
  if (!card || card.state !== "new") {
    return state;
  }

  const cards = state.cards.map((item) =>
    item.wordId === wordId
      ? {
          ...item,
          state: "learning" as const,
          step: 0,
          dueDate: today,
        }
      : item,
  );

  const queue =
    session.queue.length > 1
      ? [...session.queue.slice(1), wordId]
      : session.queue;

  return {
    ...state,
    cards,
    session: {
      ...session,
      queue,
    },
  };
}

export function commitSessionAnswer(
  state: AppState,
  correct: boolean,
  today: string,
  usedHint = false,
): AppState {
  const session = state.session;
  const wordId = currentSessionWordId(state);
  if (!session || !wordId) {
    return state;
  }

  const passed = correct && !usedHint;
  const cards = state.cards.map((card) =>
    card.wordId === wordId
      ? applyAnswer(card, { correct, usedHint }, today)
      : card,
  );
  const nextQueue = applySessionAnswer(
    { queue: session.queue, done: session.done },
    passed,
  );

  return {
    ...state,
    cards,
    session: {
      ...session,
      queue: nextQueue.queue,
      done: nextQueue.done,
      completed: nextQueue.queue.length === 0,
    },
  };
}

export function addWordToState(
  state: AppState,
  english: string,
  translationsInput: string,
  today: string,
): AddWordResult & { state: AppState } {
  const result = addWord(state.words, english, translationsInput);
  if (!result.ok) {
    return { ...result, state };
  }

  return {
    ...result,
    state: {
      ...state,
      words: result.words,
      cards: [...state.cards, createNewCard(result.word.id, today)],
    },
  };
}

export function getProgressStats(state: AppState, today: string): ProgressStats {
  const session =
    state.session && state.session.date === today ? state.session : null;

  return {
    quotaClosed: Boolean(session?.completed),
    correctToday: session?.done.length ?? 0,
    debt: session && !session.completed ? session.queue.length : 0,
    newCount: state.cards.filter((card) => card.state === "new").length,
    learningCount: state.cards.filter((card) => card.state === "learning")
      .length,
    reviewCount: state.cards.filter((card) => card.state === "review").length,
  };
}
