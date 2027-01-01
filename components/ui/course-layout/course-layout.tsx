import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./course-layout.module.css";

export function CourseLayout({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.screen} {...markupTestId(testId)}>
      {children}
    </div>
  );
}
