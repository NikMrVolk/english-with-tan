import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./deck-study-layout.module.css";

export function DeckStudyLayout({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.screen} {...markupTestId(testId)}>
      <div className={styles.inner}>{children}</div>
    </div>
  );
}
