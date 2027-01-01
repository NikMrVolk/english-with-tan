import type { ReactNode } from "react";
import { markupTestId } from "./markup-test-id";

const LOOK_CLASS = {
  page: "page-stack",
  copy: "onboarding-copy",
  hero: "home-hero",
  art: "onboarding-art",
  section: "cards-section",
  grid: "cards-grid",
  courses: "course-list",
  lessons: "course-lesson-list",
  choices: "choice-list",
  topics: "topic-grid",
  letters: "lesson-letters",
  built: "lesson-built",
  fallback: "lesson-fallback",
  counts: "lesson-counts",
  actions: "cards-actions",
  quiz: "quiz-list",
  lessonChoices: "lesson-choices",
} as const;

export function Stack({
  look = "page",
  as: Tag = "div",
  testId,
  children,
}: {
  look?: keyof typeof LOOK_CLASS;
  as?: "div" | "section";
  testId?: string;
  children: ReactNode;
}) {
  return (
    <Tag className={LOOK_CLASS[look]} {...markupTestId(testId)}>
      {children}
    </Tag>
  );
}
