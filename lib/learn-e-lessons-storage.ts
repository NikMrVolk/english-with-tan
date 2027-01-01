import type {
  LessonAttempt,
  LessonProgress,
  LessonsState,
} from "./learn-e-lessons-types";

export const LEARN_E_LESSONS_STORAGE_KEY = "learn-e:lessons:v1";

const SERVER_STATE: LessonsState = { progress: {} };
const listeners = new Set<() => void>();

let snapshot: LessonsState = SERVER_STATE;
let hydrated = false;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
}

function readAttempts(value: unknown): LessonAttempt[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (!isRecord(item) || typeof item.taskId !== "string") {
      return [];
    }

    return [
      {
        taskId: item.taskId,
        correct: item.correct === true,
        given: typeof item.given === "string" ? item.given : "",
      },
    ];
  });
}

function readLastCorrect(value: unknown): boolean | null {
  if (value === true) {
    return true;
  }
  if (value === false) {
    return false;
  }
  return null;
}

function readProgress(value: unknown): LessonProgress | null {
  if (!isRecord(value)) {
    return null;
  }

  if (typeof value.courseId !== "string" || typeof value.lessonId !== "string") {
    return null;
  }

  return {
    courseId: value.courseId,
    lessonId: value.lessonId,
    currentIndex: readCount(value.currentIndex),
    correctCount: readCount(value.correctCount),
    wrongCount: readCount(value.wrongCount),
    completed: value.completed === true,
    lastCorrect: readLastCorrect(value.lastCorrect),
    lastExpected: typeof value.lastExpected === "string" ? value.lastExpected : "",
    attempts: readAttempts(value.attempts),
  };
}

export function emptyLessonsState(): LessonsState {
  return { progress: {} };
}

export function lessonProgressKey(courseId: string, lessonId: string): string {
  return `${courseId}:${lessonId}`;
}

export function parseLessonsState(raw: string | null): LessonsState {
  if (!raw) {
    return emptyLessonsState();
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed) || !isRecord(parsed.progress)) {
      return emptyLessonsState();
    }

    const progress: Record<string, LessonProgress> = {};
    for (const [key, value] of Object.entries(parsed.progress)) {
      const item = readProgress(value);
      if (item) {
        progress[key] = item;
      }
    }

    return { progress };
  } catch {
    return emptyLessonsState();
  }
}

export function emptyLessonProgress(
  courseId: string,
  lessonId: string,
): LessonProgress {
  return {
    courseId,
    lessonId,
    currentIndex: 0,
    correctCount: 0,
    wrongCount: 0,
    completed: false,
    lastCorrect: null,
    lastExpected: "",
    attempts: [],
  };
}

export function loadLessonsState(): LessonsState {
  if (typeof window === "undefined") {
    return emptyLessonsState();
  }

  return parseLessonsState(
    window.localStorage.getItem(LEARN_E_LESSONS_STORAGE_KEY),
  );
}

export function saveLessonsState(state: LessonsState): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    LEARN_E_LESSONS_STORAGE_KEY,
    JSON.stringify(state),
  );
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeLessons(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function hydrateLessonsState(): LessonsState {
  if (!hydrated) {
    snapshot = loadLessonsState();
    hydrated = true;
  }
  return snapshot;
}

export function getLessonsSnapshot(): LessonsState {
  return hydrateLessonsState();
}

export function getLessonsServerSnapshot(): LessonsState {
  return SERVER_STATE;
}

export function subscribeLessonsReady(): () => void {
  return () => {};
}

export function getLessonsReadySnapshot(): boolean {
  hydrateLessonsState();
  return true;
}

export function getLessonsReadyServerSnapshot(): boolean {
  return false;
}

export function publishLessonsState(next: LessonsState): void {
  snapshot = next;
  saveLessonsState(next);
  emit();
}

export function readLessonProgress(
  state: LessonsState,
  courseId: string,
  lessonId: string,
): LessonProgress {
  return (
    state.progress[lessonProgressKey(courseId, lessonId)] ??
    emptyLessonProgress(courseId, lessonId)
  );
}

export function writeLessonProgress(progress: LessonProgress): void {
  const current = hydrateLessonsState();
  publishLessonsState({
    progress: {
      ...current.progress,
      [lessonProgressKey(progress.courseId, progress.lessonId)]: progress,
    },
  });
}
