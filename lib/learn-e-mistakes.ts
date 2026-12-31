import {
  checkAssembledWord,
  checkLessonAnswer,
  checkTypedTranslation,
  checkVoiceAnswer,
  expectedAnswerText,
} from "./learn-e-answer";
import { checkTranslation } from "./learn-e-cards";
import { findLesson } from "./learn-e-lessons";
import type { LessonAnswerKind, LessonsState } from "./learn-e-lessons-types";
import type {
  CardMistake,
  CardMistakeInput,
  LearnEMistake,
  LearnEMistakesState,
  LessonMistake,
  LessonMistakeInput,
} from "./learn-e-mistakes-types";

const LESSON_KINDS: LessonAnswerKind[] = ["type", "choice", "assemble", "voice"];

export function emptyMistakesState(): LearnEMistakesState {
  return { items: [] };
}

export function lessonMistakeId(
  courseId: string,
  lessonId: string,
  taskId: string,
): string {
  return `lesson:${courseId}:${lessonId}:${taskId}`;
}

export function cardMistakeId(deckId: string, cardId: string): string {
  return `card:${deckId}:${cardId}`;
}

export function isLessonKind(value: unknown): value is LessonAnswerKind {
  return LESSON_KINDS.includes(value as LessonAnswerKind);
}

export function buildLessonMistake(input: LessonMistakeInput): LessonMistake {
  return {
    source: "lesson",
    id: lessonMistakeId(input.courseId, input.lessonId, input.taskId),
    courseId: input.courseId,
    lessonId: input.lessonId,
    taskId: input.taskId,
    prompt: input.prompt,
    expected: input.expected,
    given: input.given,
    kind: input.kind,
  };
}

export function buildCardMistake(input: CardMistakeInput): CardMistake {
  return {
    source: "card",
    id: cardMistakeId(input.deckId, input.cardId),
    deckId: input.deckId,
    cardId: input.cardId,
    term: input.term,
    expected: input.expected,
    given: input.given,
  };
}

export function upsertMistake(
  state: LearnEMistakesState,
  mistake: LearnEMistake,
): LearnEMistakesState {
  const index = state.items.findIndex((item) => item.id === mistake.id);
  if (index === -1) {
    return { items: [...state.items, mistake] };
  }

  const items = [...state.items];
  items[index] = mistake;
  return { items };
}

export function removeMistake(
  state: LearnEMistakesState,
  id: string,
): LearnEMistakesState {
  return { items: state.items.filter((item) => item.id !== id) };
}

export function findMistake(
  state: LearnEMistakesState,
  id: string,
): LearnEMistake | undefined {
  return state.items.find((item) => item.id === id);
}

function lastAttemptsByTask(
  attempts: LessonsState["progress"][string]["attempts"],
): Map<string, { correct: boolean; given: string }> {
  const last = new Map<string, { correct: boolean; given: string }>();
  for (const attempt of attempts) {
    last.set(attempt.taskId, {
      correct: attempt.correct,
      given: attempt.given,
    });
  }
  return last;
}

export function collectMistakesFromLessons(
  lessonsState: LessonsState,
): LessonMistake[] {
  const collected: LessonMistake[] = [];

  for (const progress of Object.values(lessonsState.progress)) {
    const lesson = findLesson(progress.courseId, progress.lessonId);
    if (!lesson) {
      continue;
    }

    const lastAttempts = lastAttemptsByTask(progress.attempts);
    for (const task of lesson.tasks) {
      const attempt = lastAttempts.get(task.id);
      if (!attempt || attempt.correct) {
        continue;
      }

      collected.push(
        buildLessonMistake({
          courseId: progress.courseId,
          lessonId: progress.lessonId,
          taskId: task.id,
          prompt: task.promptEn,
          expected: expectedAnswerText(task),
          given: attempt.given,
          kind: task.kind,
        }),
      );
    }
  }

  return collected;
}

export function listVisibleMistakes(
  mistakes: LearnEMistakesState,
  lessonsState: LessonsState,
): LearnEMistake[] {
  const seen = new Set(mistakes.items.map((item) => item.id));
  const extra = collectMistakesFromLessons(lessonsState).filter(
    (item) => !seen.has(item.id),
  );
  return [...mistakes.items, ...extra];
}

function checkLessonMistakeWithoutTask(
  mistake: LessonMistake,
  input: string,
): boolean {
  if (mistake.kind === "assemble") {
    return checkAssembledWord(input, mistake.expected);
  }
  if (mistake.kind === "voice") {
    return (
      checkVoiceAnswer(input, [mistake.expected]) ||
      checkTypedTranslation(input, [mistake.expected])
    );
  }
  return checkTypedTranslation(input, [mistake.expected]);
}

export function checkLessonMistakeAnswer(
  mistake: LessonMistake,
  input: string,
): boolean {
  const lesson = findLesson(mistake.courseId, mistake.lessonId);
  const task = lesson?.tasks.find((item) => item.id === mistake.taskId);
  if (task) {
    return checkLessonAnswer(task, input);
  }
  return checkLessonMistakeWithoutTask(mistake, input);
}

export function checkCardMistakeAnswer(
  mistake: CardMistake,
  input: string,
): boolean {
  return checkTranslation(input, mistake.expected);
}

export function checkMistakeAnswer(
  mistake: LearnEMistake,
  input: string,
): boolean {
  if (mistake.source === "lesson") {
    return checkLessonMistakeAnswer(mistake, input);
  }
  return checkCardMistakeAnswer(mistake, input);
}
