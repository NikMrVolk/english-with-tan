import type { ReactNode } from "react";
import styles from "./main.module.css";

export function Main({ children }: { children: ReactNode }) {
  return <div className={styles.main}>{children}</div>;
}
