import type { ReactNode } from "react";
import styles from "./deck-study-tools.module.css";

export function DeckStudyTools({ children }: { children: ReactNode }) {
  return <div className={styles.tools}>{children}</div>;
}
