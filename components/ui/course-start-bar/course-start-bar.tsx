import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./course-start-bar.module.css";

export function CourseStartBar({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.bar} {...markupTestId(testId)}>
      {children}
    </div>
  );
}
