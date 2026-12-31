import type { LessonAnswerKind, LessonTask } from "./learn-e-lessons-types";

export function normalizeLessonText(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase("ru-RU")
    .replace(/[.,!?;:«»"'`’]/g, "")
    .replace(/\s+/g, " ");
}

export function checkTypedTranslation(
  input: string,
  acceptedRu: string[],
): boolean {
  const normalized = normalizeLessonText(input);
  if (!normalized) {
    return false;
  }

  return acceptedRu.some(
    (item) => normalizeLessonText(item) === normalized,
  );
}

export function checkChoiceAnswer(input: string, acceptedRu: string[]): boolean {
  return checkTypedTranslation(input, acceptedRu);
}

export function checkAssembledWord(input: string, assembleWord: string): boolean {
  const normalized = normalizeLessonText(input).replace(/\s+/g, "");
  const expected = normalizeLessonText(assembleWord).replace(/\s+/g, "");
  if (!normalized || !expected) {
    return false;
  }

  return normalized === expected;
}

export function checkVoiceAnswer(input: string, acceptedEn: string[]): boolean {
  const normalized = normalizeLessonText(input);
  if (!normalized) {
    return false;
  }

  return acceptedEn.some((item) => normalizeLessonText(item) === normalized);
}

export function expectedAnswerText(task: LessonTask): string {
  if (task.kind === "assemble") {
    return task.assembleWord;
  }

  if (task.kind === "voice") {
    return task.acceptedEn[0] ?? task.speakEn;
  }

  return task.acceptedRu[0] ?? task.translationRu;
}

export function checkLessonAnswer(task: LessonTask, input: string): boolean {
  if (task.kind === "type") {
    return checkTypedTranslation(input, task.acceptedRu);
  }

  if (task.kind === "choice") {
    return checkChoiceAnswer(input, task.acceptedRu);
  }

  if (task.kind === "assemble") {
    return checkAssembledWord(input, task.assembleWord);
  }

  return (
    checkVoiceAnswer(input, task.acceptedEn) ||
    checkTypedTranslation(input, task.acceptedRu)
  );
}

export function fallbackKindsForVoice(): LessonAnswerKind[] {
  return ["type", "choice", "assemble"];
}
