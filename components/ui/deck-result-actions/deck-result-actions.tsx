import type { ReactNode } from "react";
import styles from "./deck-result-actions.module.css";

export function DeckResultActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}
