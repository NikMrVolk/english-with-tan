import type { LearnECardsState } from "@/lib/learn-e-cards-types";
import { findDeck } from "@/lib/learn-e-cards";
import { findCourse } from "@/lib/courses";
import { findLesson } from "@/lib/learn-e-lessons";
import type { LessonAnswerKind } from "@/lib/learn-e-lessons-types";
import type { LearnEMistake } from "@/lib/learn-e-mistakes-types";

export type MistakeFilter = "all" | "lesson" | "card" | LessonAnswerKind;

export const MISTAKE_FILTERS: MistakeFilter[] = [
  "all",
  "lesson",
  "card",
  "type",
  "choice",
  "assemble",
  "voice",
];

export function mistakeTitle(mistake: LearnEMistake): string {
  if (mistake.source === "lesson") {
    return mistake.prompt;
  }
  return mistake.term;
}

export function mistakeKindMessageId(mistake: LearnEMistake): string {
  if (mistake.source === "card") {
    return "mistakes.kind.card";
  }
  return `mistakes.kind.${mistake.kind}`;
}

export function mistakeFilterMessageId(filter: MistakeFilter): string {
  return `mistakes.filter.${filter}`;
}

export function relatedInfo(
  mistake: LearnEMistake,
  cardsState: LearnECardsState,
  labels: {
    course: string;
    lesson: string;
    deck: string;
    relatedLesson: (course: string, lesson: string) => string;
  },
): { href: string; label: string } {
  if (mistake.source === "lesson") {
    const course = findCourse(mistake.courseId);
    const lesson = findLesson(mistake.courseId, mistake.lessonId);
    return {
      href: `/courses/${mistake.courseId}/lessons/${mistake.lessonId}`,
      label: labels.relatedLesson(
        course?.title ?? labels.course,
        lesson?.title ?? labels.lesson,
      ),
    };
  }

  const deck = findDeck(cardsState, mistake.deckId);
  return {
    href: `/cards/${mistake.deckId}`,
    label: deck?.title ?? labels.deck,
  };
}

export function matchesFilter(
  mistake: LearnEMistake,
  filter: MistakeFilter,
): boolean {
  if (filter === "all") {
    return true;
  }
  if (filter === "lesson") {
    return mistake.source === "lesson";
  }
  if (filter === "card") {
    return mistake.source === "card";
  }
  return mistake.source === "lesson" && mistake.kind === filter;
}

export function matchesQuery(
  mistake: LearnEMistake,
  query: string,
  relatedLabel: string,
  kindLabel: string,
): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }

  const haystack = [
    mistakeTitle(mistake),
    mistake.given,
    mistake.expected,
    kindLabel,
    relatedLabel,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(needle);
}
