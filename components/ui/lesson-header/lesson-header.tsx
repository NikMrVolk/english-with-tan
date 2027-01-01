import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import { Progress } from "../progress";
import styles from "./lesson-header.module.css";

export function LessonHeader({
  back,
  value,
  aside,
  testId,
}: {
  back: ReactNode;
  value: number;
  aside?: ReactNode;
  testId?: string;
}) {
  return (
    <div className={styles.header} {...markupTestId(testId)}>
      {back}
      <div className={styles.progress}>
        <Progress look="lesson" value={value} />
      </div>
      {aside}
    </div>
  );
}
