import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./mistakes-board.module.css";

export function MistakesBoard({
  list,
  retry,
  testId,
}: {
  list: ReactNode;
  retry: ReactNode;
  testId?: string;
}) {
  return (
    <div className={styles.board} {...markupTestId(testId)}>
      <div className={styles.list}>{list}</div>
      <div className={styles.retry}>{retry}</div>
    </div>
  );
}
