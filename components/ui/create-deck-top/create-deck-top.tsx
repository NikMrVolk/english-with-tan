import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";
import styles from "./create-deck-top.module.css";

export function CreateDeckTop({
  title,
  count,
  back,
  testId,
}: {
  title: string;
  count: string;
  back: ReactNode;
  testId?: string;
}) {
  return (
    <header className={styles.top} {...markupTestId(testId)}>
      <div className={styles.back}>{back}</div>
      <Typography as="h1" variant="title">
        {title}
      </Typography>
      <Typography variant="meta" testId="create-deck-count">
        {count}
      </Typography>
    </header>
  );
}
