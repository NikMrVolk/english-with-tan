import type { ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import styles from "./deck-study-card.module.css";

export function DeckStudyCard({
  look,
  testId,
  children,
}: {
  look: "study" | "quiz";
  testId?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cx(
        styles.card,
        look === "study" && styles.study,
        look === "quiz" && styles.quiz,
      )}
      data-look={look}
      {...markupTestId(testId)}
    >
      {children}
    </section>
  );
}
