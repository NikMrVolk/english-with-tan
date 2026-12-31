import { useSyncExternalStore } from "react";
import {
  buildCardMistake,
  buildLessonMistake,
  checkCardMistakeAnswer,
  checkLessonMistakeAnswer,
  emptyMistakesState,
  findMistake,
  isLessonKind,
  removeMistake,
  upsertMistake,
} from "./learn-e-mistakes";
import type {
  CardMistake,
  CardMistakeInput,
  LearnEMistake,
  LearnEMistakesSnapshot,
  LearnEMistakesState,
  LessonMistake,
  LessonMistakeInput,
} from "./learn-e-mistakes-types";

export const LEARN_E_MISTAKES_STORAGE_KEY = "learn-e:mistakes:v1";

const SERVER_SNAPSHOT: LearnEMistakesSnapshot = {
  state: emptyMistakesState(),
  saveFailed: false,
};

const listeners = new Set<() => void>();

let snapshot: LearnEMistakesSnapshot = SERVER_SNAPSHOT;
let hydrated = false;

function emit(): void {
  listeners.forEach((listener) => listener());
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readLessonMistake(value: Record<string, unknown>): LessonMistake | null {
  if (
    typeof value.courseId !== "string" ||
    typeof value.lessonId !== "string" ||
    typeof value.taskId !== "string" ||
    typeof value.prompt !== "string" ||
    typeof value.expected !== "string" ||
    typeof value.given !== "string" ||
    !isLessonKind(value.kind)
  ) {
    return null;
  }

  return buildLessonMistake({
    courseId: value.courseId,
    lessonId: value.lessonId,
    taskId: value.taskId,
    prompt: value.prompt,
    expected: value.expected,
    given: value.given,
    kind: value.kind,
  });
}

function readCardMistake(value: Record<string, unknown>): CardMistake | null {
  if (
    typeof value.deckId !== "string" ||
    typeof value.cardId !== "string" ||
    typeof value.term !== "string" ||
    typeof value.expected !== "string" ||
    typeof value.given !== "string"
  ) {
    return null;
  }

  return buildCardMistake({
    deckId: value.deckId,
    cardId: value.cardId,
    term: value.term,
    expected: value.expected,
    given: value.given,
  });
}

function readMistake(value: unknown): LearnEMistake | null {
  if (!isRecord(value)) {
    return null;
  }
  if (value.source === "lesson") {
    return readLessonMistake(value);
  }
  if (value.source === "card") {
    return readCardMistake(value);
  }
  return null;
}

export function parseMistakesState(raw: string | null): LearnEMistakesState {
  if (!raw) {
    return emptyMistakesState();
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed) || !Array.isArray(parsed.items)) {
      return emptyMistakesState();
    }

    const items: LearnEMistake[] = [];
    const seen = new Set<string>();
    for (const value of parsed.items) {
      const mistake = readMistake(value);
      if (!mistake || seen.has(mistake.id)) {
        continue;
      }
      seen.add(mistake.id);
      items.push(mistake);
    }

    return { items };
  } catch {
    return emptyMistakesState();
  }
}

export function loadMistakesState(): LearnEMistakesState {
  if (typeof window === "undefined") {
    return emptyMistakesState();
  }

  try {
    return parseMistakesState(
      window.localStorage.getItem(LEARN_E_MISTAKES_STORAGE_KEY),
    );
  } catch {
    return emptyMistakesState();
  }
}

export function saveMistakesState(state: LearnEMistakesState): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(
      LEARN_E_MISTAKES_STORAGE_KEY,
      JSON.stringify(state),
    );
    return true;
  } catch {
    return false;
  }
}

function hydrateClientSnapshot(): LearnEMistakesSnapshot {
  if (!hydrated) {
    snapshot = {
      state: loadMistakesState(),
      saveFailed: false,
    };
    hydrated = true;
  }
  return snapshot;
}

export function subscribeLearnEMistakes(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getLearnEMistakesSnapshot(): LearnEMistakesSnapshot {
  return hydrateClientSnapshot();
}

export function getLearnEMistakesServerSnapshot(): LearnEMistakesSnapshot {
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

function publish(next: LearnEMistakesState): boolean {
  if (!saveMistakesState(next)) {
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

export function recordLessonMistake(input: LessonMistakeInput): boolean {
  const current = hydrateClientSnapshot().state;
  return publish(upsertMistake(current, buildLessonMistake(input)));
}

export function recordCardMistake(input: CardMistakeInput): boolean {
  const current = hydrateClientSnapshot().state;
  return publish(upsertMistake(current, buildCardMistake(input)));
}

export function resolveMistake(id: string): boolean {
  const current = hydrateClientSnapshot().state;
  if (!findMistake(current, id)) {
    return true;
  }
  return publish(removeMistake(current, id));
}

export function retryLessonMistake(
  id: string,
  given: string,
): { saved: boolean; correct: boolean } {
  const current = hydrateClientSnapshot().state;
  const mistake = findMistake(current, id);
  if (!mistake || mistake.source !== "lesson") {
    return { saved: true, correct: false };
  }

  const correct = checkLessonMistakeAnswer(mistake, given);
  if (correct) {
    return { saved: resolveMistake(id), correct: true };
  }

  return {
    saved: recordLessonMistake({
      courseId: mistake.courseId,
      lessonId: mistake.lessonId,
      taskId: mistake.taskId,
      prompt: mistake.prompt,
      expected: mistake.expected,
      given,
      kind: mistake.kind,
    }),
    correct: false,
  };
}

export function retryCardMistake(
  id: string,
  given: string,
): { saved: boolean; correct: boolean } {
  const current = hydrateClientSnapshot().state;
  const mistake = findMistake(current, id);
  if (!mistake || mistake.source !== "card") {
    return { saved: true, correct: false };
  }

  const correct = checkCardMistakeAnswer(mistake, given);
  if (correct) {
    return { saved: resolveMistake(id), correct: true };
  }

  return {
    saved: recordCardMistake({
      deckId: mistake.deckId,
      cardId: mistake.cardId,
      term: mistake.term,
      expected: mistake.expected,
      given,
    }),
    correct: false,
  };
}

export function useLearnEMistakes(): LearnEMistakesSnapshot & { ready: boolean } {
  const current = useSyncExternalStore(
    subscribeLearnEMistakes,
    getLearnEMistakesSnapshot,
    getLearnEMistakesServerSnapshot,
  );
  const ready = useSyncExternalStore(
    subscribeReady,
    getReadySnapshot,
    getReadyServerSnapshot,
  );

  return { ...current, ready };
}

export function resetLearnEMistakesClientForTests(): void {
  snapshot = SERVER_SNAPSHOT;
  hydrated = false;
}
