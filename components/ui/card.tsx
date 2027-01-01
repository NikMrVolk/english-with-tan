import type { FormEventHandler, ReactNode } from "react";
import { cx } from "./cx";
import { markupTestId } from "./markup-test-id";

const LOOK_CLASS = {
  auth: "auth-card",
  survey: "survey-card",
  home: "home-card",
  course: "course-card",
  stub: "stub-card",
  flash: "flash-card",
  panel: "cards-panel",
  result: "result-card",
  confirm: "confirm-card",
  lesson: "lesson-card",
  complete: "lesson-complete-card",
  count: "lesson-count",
  empty: "empty-state",
  feedback: "lesson-feedback",
  form: "cards-form",
  hero: "auth-hero",
  lessonItem: "course-lesson-card",
} as const;

export function Card({
  look,
  as: Tag = "div",
  tone,
  testId,
  onSubmit,
  children,
}: {
  look: keyof typeof LOOK_CLASS;
  as?: "div" | "section" | "article" | "form";
  tone?: "correct" | "wrong";
  testId?: string;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}) {
  const className = cx(
    LOOK_CLASS[look],
    tone === "correct" && "is-correct",
    tone === "wrong" && "is-wrong",
  );

  if (Tag === "form") {
    return (
      <form className={className} {...markupTestId(testId)} onSubmit={onSubmit}>
        {children}
      </form>
    );
  }

  return (
    <Tag className={className} {...markupTestId(testId)}>
      {children}
    </Tag>
  );
}
