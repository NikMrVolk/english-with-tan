import type { LessonAnswerKind } from "./learn-e-lessons-types";

export type LessonMistake = {
  source: "lesson";
  id: string;
  courseId: string;
  lessonId: string;
  taskId: string;
  prompt: string;
  expected: string;
  given: string;
  kind: LessonAnswerKind;
};

export type CardMistake = {
  source: "card";
  id: string;
  deckId: string;
  cardId: string;
  term: string;
  expected: string;
  given: string;
};

export type LearnEMistake = LessonMistake | CardMistake;

export type LearnEMistakesState = {
  items: LearnEMistake[];
};

export type LearnEMistakesSnapshot = {
  state: LearnEMistakesState;
  saveFailed: boolean;
};

export type LessonMistakeInput = {
  courseId: string;
  lessonId: string;
  taskId: string;
  prompt: string;
  expected: string;
  given: string;
  kind: LessonAnswerKind;
};

export type CardMistakeInput = {
  deckId: string;
  cardId: string;
  term: string;
  expected: string;
  given: string;
};
