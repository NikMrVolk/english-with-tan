import type { ReactNode } from "react";
import { Typography } from "../typography";
import styles from "./deck-result-copy.module.css";

export function DeckResultCopy({
  kicker,
  title,
}: {
  kicker: ReactNode;
  title: string;
}) {
  return (
    <div className={styles.copy}>
      <Typography variant="note">{kicker}</Typography>
      <Typography as="h1" variant="title">
        {title}
      </Typography>
    </div>
  );
}
