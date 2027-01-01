import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./course-lesson-rows.module.css";

export function CourseLessonRows({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.rows} {...markupTestId(testId)}>
      {children}
    </div>
  );
}
