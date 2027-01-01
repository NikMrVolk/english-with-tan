import type { ReactNode } from "react";
import styles from "./delete-deck-actions.module.css";

export function DeleteDeckActions({
  look,
  children,
}: {
  look?: "confirm" | "back";
  children: ReactNode;
}) {
  if (look === "back") {
    return <div className={styles.back}>{children}</div>;
  }
  return <div className={styles.actions}>{children}</div>;
}
