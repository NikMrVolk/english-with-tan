import type { ReactNode } from "react";
import styles from "./create-deck-panel.module.css";

export function CreateDeckPanel({ children }: { children: ReactNode }) {
  return <div className={styles.panel}>{children}</div>;
}
