export type LessonAnswerKind = "type" | "choice" | "assemble" | "voice";

export type LessonArtId =
  | "counter"
  | "menu"
  | "pay"
  | "receipt"
  | "street"
  | "bus"
  | "ticket";

export type LessonTask = {
  id: string;
  kind: LessonAnswerKind;
  promptEn: string;
  speakEn: string;
  translationRu: string;
  acceptedRu: string[];
  acceptedEn: string[];
  choicesRu: string[];
  assembleWord: string;
};

export type Lesson = {
  id: string;
  courseId: string;
  title: string;
  summary: string;
  art: LessonArtId;
  tasks: LessonTask[];
};

export type LessonAttempt = {
  taskId: string;
  correct: boolean;
  given: string;
};

export type LessonProgress = {
  courseId: string;
  lessonId: string;
  currentIndex: number;
  correctCount: number;
  wrongCount: number;
  completed: boolean;
  lastCorrect: boolean | null;
  lastExpected: string;
  attempts: LessonAttempt[];
};

export type LessonsState = {
  progress: Record<string, LessonProgress>;
};
