import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./stack.module.css";

const LOOK_CLASS = {
  page: styles.page,
  home: styles.home,
  cardsList: styles.cardsList,
  copy: styles.copy,
  hero: styles.hero,
  art: styles.art,
  section: styles.section,
  grid: styles.grid,
  courses: styles.courses,
  lessons: styles.lessons,
  choices: styles.choices,
  topics: styles.topics,
  letters: styles.letters,
  built: styles.built,
  fallback: styles.fallback,
  counts: styles.counts,
  actions: styles.actions,
  quiz: styles.quiz,
  lessonChoices: styles.lessonChoices,
  mistakes: styles.mistakes,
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
    <Tag className={LOOK_CLASS[look]} data-look={look} {...markupTestId(testId)}>
      {children}
    </Tag>
  );
}
