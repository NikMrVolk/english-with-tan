import { useSyncExternalStore } from "react";
import { listDecks } from "./learn-e-cards";
import { loadLearnECardsState } from "./learn-e-cards-storage";
import type { LearnECardsState } from "./learn-e-cards-types";
import { findLesson } from "./learn-e-lessons";
import { loadLessonsState } from "./learn-e-lessons-storage";
import type { LessonAnswerKind, LessonsState } from "./learn-e-lessons-types";
import type {
  LearnEAchievement,
  LearnEProfileLevel,
  LearnEProfileSnapshot,
  LearnEProfileState,
  LearnEProfileView,
  LearnESkillAxis,
} from "./learn-e-profile-types";

export const LEARN_E_PROFILE_STORAGE_KEY = "learn-e:profile:v1";

export const PROFILE_LEVELS: LearnEProfileLevel[] = [
  { id: "starter", label: "Новичок", minPoints: 0 },
  { id: "learner", label: "Ученик", minPoints: 10 },
  { id: "practice", label: "Практик", minPoints: 30 },
  { id: "confident", label: "Уверенный", minPoints: 60 },
];

const SERVER_SNAPSHOT: LearnEProfileSnapshot = {
  state: { studyDays: [] },
  saveFailed: false,
};

const listeners = new Set<() => void>();

let snapshot: LearnEProfileSnapshot = SERVER_SNAPSHOT;
let hydrated = false;

function emit(): void {
  listeners.forEach((listener) => listener());
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function emptyProfileState(): LearnEProfileState {
  return { studyDays: [] };
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  const utc = Date.UTC(year, month - 1, day);
  const date = new Date(utc);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function minskCalendarDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Minsk",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function shiftIsoDate(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  const nextYear = shifted.getUTCFullYear();
  const nextMonth = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const nextDay = String(shifted.getUTCDate()).padStart(2, "0");
  return `${nextYear}-${nextMonth}-${nextDay}`;
}

function uniqueSortedDays(days: string[]): string[] {
  return [...new Set(days.filter(isIsoDate))].sort();
}

export function parseProfileState(raw: string | null): LearnEProfileState {
  if (!raw) {
    return emptyProfileState();
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed) || !Array.isArray(parsed.studyDays)) {
      return emptyProfileState();
    }

    return {
      studyDays: uniqueSortedDays(
        parsed.studyDays.filter((item): item is string => typeof item === "string"),
      ),
    };
  } catch {
    return emptyProfileState();
  }
}

export function loadProfileState(): LearnEProfileState {
  if (typeof window === "undefined") {
    return emptyProfileState();
  }

  try {
    return parseProfileState(
      window.localStorage.getItem(LEARN_E_PROFILE_STORAGE_KEY),
    );
  } catch {
    return emptyProfileState();
  }
}

export function saveProfileState(state: LearnEProfileState): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(
      LEARN_E_PROFILE_STORAGE_KEY,
      JSON.stringify({ studyDays: uniqueSortedDays(state.studyDays) }),
    );
    return true;
  } catch {
    return false;
  }
}

function hydrateClientSnapshot(): LearnEProfileSnapshot {
  if (!hydrated) {
    snapshot = {
      state: loadProfileState(),
      saveFailed: false,
    };
    hydrated = true;
  }
  return snapshot;
}

export function subscribeLearnEProfile(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getLearnEProfileSnapshot(): LearnEProfileSnapshot {
  return hydrateClientSnapshot();
}

export function getLearnEProfileServerSnapshot(): LearnEProfileSnapshot {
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

function publish(next: LearnEProfileState): boolean {
  if (!saveProfileState(next)) {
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

export function markStudyDay(isoDate: string): boolean {
  if (!isIsoDate(isoDate)) {
    return false;
  }

  const current = hydrateClientSnapshot().state;
  if (current.studyDays.includes(isoDate)) {
    return true;
  }

  return publish({
    studyDays: uniqueSortedDays([...current.studyDays, isoDate]),
  });
}

export function lessonCorrectPoints(lessons: LessonsState): number {
  return Object.values(lessons.progress).reduce(
    (sum, progress) => sum + progress.correctCount,
    0,
  );
}

export function cardCorrectPoints(cards: LearnECardsState): number {
  const known = new Set<string>();
  for (const deck of listDecks(cards)) {
    const progress = cards.progress[deck.id];
    if (!progress) {
      continue;
    }
    for (const card of deck.cards) {
      if (progress.knownIds.includes(card.id)) {
        known.add(`${deck.id}:${card.id}`);
      }
    }
  }
  return known.size;
}

export function profilePoints(
  lessons: LessonsState,
  cards: LearnECardsState,
): number {
  return lessonCorrectPoints(lessons) + cardCorrectPoints(cards);
}

export function studyStreakDays(studyDays: string[], today: string): number {
  if (!isIsoDate(today)) {
    return 0;
  }

  const days = new Set(uniqueSortedDays(studyDays));
  let cursor = days.has(today) ? today : shiftIsoDate(today, -1);
  if (!days.has(cursor)) {
    return 0;
  }

  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = shiftIsoDate(cursor, -1);
  }
  return streak;
}

export function profileLevel(points: number): LearnEProfileLevel {
  let current = PROFILE_LEVELS[0];
  for (const level of PROFILE_LEVELS) {
    if (points >= level.minPoints) {
      current = level;
    }
  }
  return current;
}

function skillPercent(correct: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.round((correct / total) * 100);
}

function lessonKindStats(
  lessons: LessonsState,
  kinds: LessonAnswerKind[],
): { correct: number; total: number } {
  let correct = 0;
  let total = 0;

  for (const progress of Object.values(lessons.progress)) {
    const lesson = findLesson(progress.courseId, progress.lessonId);
    if (!lesson) {
      continue;
    }

    for (const attempt of progress.attempts) {
      const task = lesson.tasks.find((item) => item.id === attempt.taskId);
      if (!task || !kinds.includes(task.kind)) {
        continue;
      }
      total += 1;
      if (attempt.correct) {
        correct += 1;
      }
    }
  }

  return { correct, total };
}

export function profileRadar(
  lessons: LessonsState,
  cards: LearnECardsState,
): LearnESkillAxis[] {
  const decks = listDecks(cards);
  const totalCards = decks.reduce((sum, deck) => sum + deck.cards.length, 0);
  const learnedCards = cardCorrectPoints(cards);
  const translation = lessonKindStats(lessons, ["type", "choice"]);
  const assemble = lessonKindStats(lessons, ["assemble"]);
  const voice = lessonKindStats(lessons, ["voice"]);

  return [
    {
      id: "cards",
      label: "Словарь",
      value: skillPercent(learnedCards, totalCards),
    },
    {
      id: "translation",
      label: "Перевод",
      value: skillPercent(translation.correct, translation.total),
    },
    {
      id: "assemble",
      label: "Сборка",
      value: skillPercent(assemble.correct, assemble.total),
    },
    {
      id: "voice",
      label: "Голос",
      value: skillPercent(voice.correct, voice.total),
    },
  ];
}

export function profileAchievements(input: {
  lessons: LessonsState;
  cards: LearnECardsState;
  points: number;
  streakDays: number;
}): LearnEAchievement[] {
  const firstLesson = Object.values(input.lessons.progress).some(
    (progress) => progress.completed,
  );
  const firstOwnDeck = input.cards.ownDecks.length > 0;

  return [
    { id: "first-lesson", title: "Первый урок", earned: firstLesson },
    { id: "first-own-deck", title: "Первый свой набор", earned: firstOwnDeck },
    { id: "streak-3", title: "Серия 3 дня", earned: input.streakDays >= 3 },
    {
      id: "ten-correct",
      title: "10 верных ответов",
      earned: input.points >= 10,
    },
  ];
}

export function buildLearnEProfile(input: {
  lessons: LessonsState;
  cards: LearnECardsState;
  studyDays: string[];
  today: string;
}): LearnEProfileView {
  const points = profilePoints(input.lessons, input.cards);
  const streakDays = studyStreakDays(input.studyDays, input.today);

  return {
    points,
    streakDays,
    level: profileLevel(points),
    radar: profileRadar(input.lessons, input.cards),
    achievements: profileAchievements({
      lessons: input.lessons,
      cards: input.cards,
      points,
      streakDays,
    }),
  };
}

export function readLearnEProfile(today: string = minskCalendarDate()): LearnEProfileView {
  return buildLearnEProfile({
    lessons: loadLessonsState(),
    cards: loadLearnECardsState(),
    studyDays: hydrateClientSnapshot().state.studyDays,
    today,
  });
}

export function useLearnEProfile(): LearnEProfileSnapshot & {
  ready: boolean;
  view: LearnEProfileView;
} {
  const current = useSyncExternalStore(
    subscribeLearnEProfile,
    getLearnEProfileSnapshot,
    getLearnEProfileServerSnapshot,
  );
  const ready = useSyncExternalStore(
    subscribeReady,
    getReadySnapshot,
    getReadyServerSnapshot,
  );

  return {
    ...current,
    ready,
    view: buildLearnEProfile({
      lessons: loadLessonsState(),
      cards: loadLearnECardsState(),
      studyDays: current.state.studyDays,
      today: minskCalendarDate(),
    }),
  };
}

export function resetLearnEProfileClientForTests(): void {
  snapshot = SERVER_SNAPSHOT;
  hydrated = false;
}
