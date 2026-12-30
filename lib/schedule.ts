import type { Card, Settings, Word } from "./types";

export const SCHEDULE_TIME_ZONE = "Europe/Minsk";

/** Days until the next review after a correct answer at this step. */
export const INTERVAL_DAYS = [0, 1, 3, 7, 14] as const;

export const LAST_STEP = INTERVAL_DAYS.length - 1;

export type ScheduleAnswer = {
  correct: boolean;
  usedHint: boolean;
};

export function todayInMinsk(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SCHEDULE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addCalendarDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return utc.toISOString().slice(0, 10);
}

export function createNewCard(wordId: string, today: string): Card {
  return {
    wordId,
    state: "new",
    step: 0,
    dueDate: today,
    lastResult: null,
  };
}

export function isDue(card: Card, today: string): boolean {
  return card.dueDate <= today;
}

function intervalForStep(step: number): number {
  const clamped = Math.max(0, Math.min(step, LAST_STEP));
  return INTERVAL_DAYS[clamped];
}

function stateForStep(step: number): Card["state"] {
  return step >= 2 ? "review" : "learning";
}

export function applyAnswer(
  card: Card,
  answer: ScheduleAnswer,
  today: string,
): Card {
  const failed = !answer.correct || answer.usedHint;

  if (failed) {
    return {
      ...card,
      state: "learning",
      step: 0,
      dueDate: today,
      lastResult: "incorrect",
    };
  }

  const nextStep = Math.min(card.step + 1, LAST_STEP);
  return {
    ...card,
    state: stateForStep(nextStep),
    step: nextStep,
    dueDate: addCalendarDays(today, intervalForStep(nextStep)),
    lastResult: "correct",
  };
}

export function buildTodayQueue(
  cards: Card[],
  words: Word[],
  settings: Settings,
  today: string,
): string[] {
  const cardsByWordId = new Map(cards.map((card) => [card.wordId, card]));
  const debt: string[] = [];
  const fresh: string[] = [];

  for (const word of words) {
    const card = cardsByWordId.get(word.id) ?? createNewCard(word.id, today);

    if (card.state === "new") {
      if (isDue(card, today)) {
        fresh.push(word.id);
      }
      continue;
    }

    if (isDue(card, today)) {
      debt.push(word.id);
    }
  }

  const limit = Math.max(0, settings.newWordsPerDay);
  return [...debt, ...fresh.slice(0, limit)];
}
