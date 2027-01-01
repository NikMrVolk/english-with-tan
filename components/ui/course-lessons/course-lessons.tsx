import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./course-lessons.module.css";

export function CourseLessons({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.lessons} {...markupTestId(testId)}>
      {children}
    </section>
  );
}
