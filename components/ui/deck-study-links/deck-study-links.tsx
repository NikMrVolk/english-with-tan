import type { ReactNode } from "react";
import styles from "./deck-study-links.module.css";

export function DeckStudyLinks({ children }: { children: ReactNode }) {
  return <div className={styles.links}>{children}</div>;
}
