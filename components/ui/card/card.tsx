import type { FormEventHandler, ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import styles from "./card.module.css";

const LOOK_CLASS = {
  auth: styles.auth,
  survey: styles.survey,
  home: styles.home,
  course: styles.course,
  stub: styles.stub,
  flash: styles.flash,
  panel: styles.panel,
  result: styles.result,
  confirm: styles.confirm,
  lesson: styles.lesson,
  preview: styles.preview,
  related: styles.related,
  complete: styles.complete,
  count: styles.count,
  empty: styles.empty,
  feedback: styles.feedback,
  form: styles.form,
  hero: styles.hero,
  lessonItem: styles.lessonItem,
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
    tone === "correct" && styles.correct,
    tone === "wrong" && styles.wrong,
  );

  if (Tag === "form") {
    return (
      <form
        className={className}
        data-look={look}
        {...markupTestId(testId)}
        onSubmit={onSubmit}
      >
        {children}
      </form>
    );
  }

  return (
    <Tag className={className} data-look={look} {...markupTestId(testId)}>
      {children}
    </Tag>
  );
}
