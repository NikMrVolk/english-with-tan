import type { ReactNode } from "react";
import { Typography } from "../typography";
import styles from "./delete-deck-copy.module.css";

export function DeleteDeckCopy({
  title,
  text,
}: {
  title: ReactNode;
  text: ReactNode;
}) {
  return (
    <div className={styles.copy}>
      <Typography as="h1" variant="title">
        {title}
      </Typography>
      <Typography variant="lead">{text}</Typography>
    </div>
  );
}
