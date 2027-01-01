import type { ReactNode } from "react";
import styles from "./deck-study-actions.module.css";

export function DeckStudyActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}
