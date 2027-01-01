import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import { Progress } from "../progress";
import { Typography } from "../typography";
import styles from "./deck-study-top.module.css";

export function DeckStudyTop({
  back,
  value,
  step,
  testId,
}: {
  back: ReactNode;
  value: number;
  step: string;
  testId?: string;
}) {
  return (
    <header className={styles.top} {...markupTestId(testId)}>
      <div className={styles.back}>{back}</div>
      <div className={styles.progress}>
        <Progress look="lesson" value={value} />
      </div>
      <Typography variant="deckMeta" testId="deck-progress">
        {step}
      </Typography>
    </header>
  );
}
