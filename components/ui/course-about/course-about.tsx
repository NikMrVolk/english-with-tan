import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./course-about.module.css";

export function CourseAbout({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.about} {...markupTestId(testId)}>
      {children}
    </div>
  );
}
