import { useSyncExternalStore } from "react";
import {
  buildOwnDeck,
  canDeleteDeck,
  clampCardIndex,
  emptyCardsState,
  emptyDeckProgress,
  findDeck,
  firstUnlearnedIndex,
  learnedCount,
  validateDeckDraft,
} from "./learn-e-cards";
import type {
  LearnECardsSnapshot,
  LearnECardsState,
  LearnEDeck,
  LearnEDeckDraft,
  LearnEDeckProgress,
} from "./learn-e-cards-types";

export const LEARN_E_CARDS_STORAGE_KEY = "learn-e:cards:v1";

const SERVER_SNAPSHOT: LearnECardsSnapshot = {
  state: emptyCardsState(),
  saveFailed: false,
};

const listeners = new Set<() => void>();

let snapshot: LearnECardsSnapshot = SERVER_SNAPSHOT;
let hydrated = false;

function emit(): void {
  listeners.forEach((listener) => listener());
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readCard(value: unknown, fallbackId: string) {
  if (!isRecord(value)) {
    return null;
  }
  if (typeof value.term !== "string" || typeof value.definition !== "string") {
    return null;
  }
  const term = value.term.trim();
  const definition = value.definition.trim();
  if (!term || !definition) {
    return null;
  }
  return {
    id: typeof value.id === "string" && value.id ? value.id : fallbackId,
    term,
    definition,
  };
}

function readOwnDeck(value: unknown): LearnEDeck | null {
  if (!isRecord(value) || typeof value.id !== "string" || !value.id) {
    return null;
  }
  if (typeof value.title !== "string" || !value.title.trim()) {
    return null;
  }
  const cardsRaw = Array.isArray(value.cards) ? value.cards : [];
  const cards = cardsRaw
    .map((card, index) => readCard(card, `${value.id}-${index + 1}`))
    .filter((card): card is NonNullable<typeof card> => card !== null);

  if (cards.length === 0) {
    return null;
  }

  return {
    id: value.id,
    title: value.title.trim(),
    description:
      typeof value.description === "string" ? value.description.trim() : "",
    origin: "own",
    cards,
  };
}

function readProgress(value: unknown): LearnEDeckProgress {
  if (!isRecord(value)) {
    return emptyDeckProgress();
  }

  const knownIds = Array.isArray(value.knownIds)
    ? value.knownIds.filter((item): item is string => typeof item === "string")
    : [];
  const index =
    typeof value.index === "number" && Number.isFinite(value.index)
      ? Math.max(0, Math.floor(value.index))
      : 0;
  const lastCheckRaw = isRecord(value.lastCheck) ? value.lastCheck : null;
  const lastCheck =
    lastCheckRaw &&
    typeof lastCheckRaw.cardId === "string" &&
    typeof lastCheckRaw.choice === "string" &&
    typeof lastCheckRaw.correct === "boolean"
      ? {
          cardId: lastCheckRaw.cardId,
          choice: lastCheckRaw.choice,
          correct: lastCheckRaw.correct,
        }
      : null;

  return { knownIds, index, lastCheck };
}

export function loadLearnECardsState(): LearnECardsState {
  if (typeof window === "undefined") {
    return emptyCardsState();
  }

  try {
    const raw = window.localStorage.getItem(LEARN_E_CARDS_STORAGE_KEY);
    if (!raw) {
      return emptyCardsState();
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) {
      return emptyCardsState();
    }

    const ownDecks = Array.isArray(parsed.ownDecks)
      ? parsed.ownDecks
          .map((deck) => readOwnDeck(deck))
          .filter((deck): deck is LearnEDeck => deck !== null)
      : [];

    const progress: Record<string, LearnEDeckProgress> = {};
    if (isRecord(parsed.progress)) {
      for (const [deckId, value] of Object.entries(parsed.progress)) {
        progress[deckId] = readProgress(value);
      }
    }

    return { ownDecks, progress };
  } catch {
    return emptyCardsState();
  }
}

export function saveLearnECardsState(state: LearnECardsState): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(
      LEARN_E_CARDS_STORAGE_KEY,
      JSON.stringify(state),
    );
    return true;
  } catch {
    return false;
  }
}

function hydrateClientSnapshot(): LearnECardsSnapshot {
  if (!hydrated) {
    snapshot = {
      state: loadLearnECardsState(),
      saveFailed: false,
    };
    hydrated = true;
  }
  return snapshot;
}

export function subscribeLearnECards(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getLearnECardsSnapshot(): LearnECardsSnapshot {
  return hydrateClientSnapshot();
}

export function getLearnECardsServerSnapshot(): LearnECardsSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribeReady(): () => void {
  return () => {};
}

function getReadySnapshot(): boolean {
  hydrateClientSnapshot();
  return true;
}

function getReadyServerSnapshot(): boolean {
  return false;
}

function publish(next: LearnECardsState): boolean {
  if (!saveLearnECardsState(next)) {
    snapshot = {
      ...hydrateClientSnapshot(),
      saveFailed: true,
    };
    emit();
    return false;
  }

  snapshot = {
    state: next,
    saveFailed: false,
  };
  emit();
  return true;
}

function withProgress(
  state: LearnECardsState,
  deckId: string,
  progress: LearnEDeckProgress,
): LearnECardsState {
  return {
    ...state,
    progress: {
      ...state.progress,
      [deckId]: progress,
    },
  };
}

export function createOwnDeck(draft: LearnEDeckDraft): string | null {
  if (validateDeckDraft(draft)) {
    return null;
  }

  const current = hydrateClientSnapshot().state;
  const deckId = `own-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  const deck = buildOwnDeck(draft, deckId);
  const saved = publish({
    ...current,
    ownDecks: [...current.ownDecks, deck],
  });
  return saved ? deckId : null;
}

export function deleteOwnDeck(deckId: string): boolean {
  const current = hydrateClientSnapshot().state;
  const deck = findDeck(current, deckId);
  if (!deck || !canDeleteDeck(deck)) {
    return false;
  }

  const progress = { ...current.progress };
  delete progress[deckId];

  return publish({
    ownDecks: current.ownDecks.filter((item) => item.id !== deckId),
    progress,
  });
}

export function markCardKnown(deckId: string, cardId: string): boolean {
  const current = hydrateClientSnapshot().state;
  const deck = findDeck(current, deckId);
  if (!deck || !deck.cards.some((card) => card.id === cardId)) {
    return false;
  }

  const progress = current.progress[deckId] ?? emptyDeckProgress();
  if (progress.knownIds.includes(cardId)) {
    return true;
  }

  return publish(
    withProgress(current, deckId, {
      ...progress,
      knownIds: [...progress.knownIds, cardId],
    }),
  );
}

export function setDeckIndex(deckId: string, index: number): boolean {
  const current = hydrateClientSnapshot().state;
  const deck = findDeck(current, deckId);
  if (!deck) {
    return false;
  }

  const progress = current.progress[deckId] ?? emptyDeckProgress();
  return publish(
    withProgress(current, deckId, {
      ...progress,
      index: clampCardIndex(deck, index),
      lastCheck: null,
    }),
  );
}

export function recordCardCheck(
  deckId: string,
  cardId: string,
  choice: string,
  correct: boolean,
): boolean {
  const current = hydrateClientSnapshot().state;
  const deck = findDeck(current, deckId);
  if (!deck || !deck.cards.some((card) => card.id === cardId)) {
    return false;
  }

  const progress = current.progress[deckId] ?? emptyDeckProgress();
  const knownIds =
    correct && !progress.knownIds.includes(cardId)
      ? [...progress.knownIds, cardId]
      : progress.knownIds;

  return publish(
    withProgress(current, deckId, {
      ...progress,
      knownIds,
      lastCheck: { cardId, choice, correct },
    }),
  );
}

export function resetDeckProgress(deckId: string): boolean {
  const current = hydrateClientSnapshot().state;
  if (!findDeck(current, deckId)) {
    return false;
  }

  return publish(withProgress(current, deckId, emptyDeckProgress()));
}

export function continueDeckIndex(deckId: string): number {
  const current = hydrateClientSnapshot().state;
  const deck = findDeck(current, deckId);
  if (!deck) {
    return 0;
  }
  const progress = current.progress[deckId] ?? emptyDeckProgress();
  if (learnedCount(deck, progress) === deck.cards.length) {
    return clampCardIndex(deck, progress.index);
  }
  return firstUnlearnedIndex(deck, progress);
}

export function useLearnECards(): LearnECardsSnapshot & { ready: boolean } {
  const current = useSyncExternalStore(
    subscribeLearnECards,
    getLearnECardsSnapshot,
    getLearnECardsServerSnapshot,
  );
  const ready = useSyncExternalStore(
    subscribeReady,
    getReadySnapshot,
    getReadyServerSnapshot,
  );

  return { ...current, ready };
}

export function resetLearnECardsClientForTests(): void {
  snapshot = SERVER_SNAPSHOT;
  hydrated = false;
}
