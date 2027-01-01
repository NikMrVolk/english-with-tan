import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./deck-study-quiz.module.css";

export function DeckStudyQuiz({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.panel} {...markupTestId(testId)}>
      <div className={styles.choices}>{children}</div>
    </section>
  );
}
