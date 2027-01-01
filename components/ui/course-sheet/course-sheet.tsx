import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./course-sheet.module.css";

export function CourseSheet({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.sheet} {...markupTestId(testId)}>
      {children}
    </section>
  );
}
