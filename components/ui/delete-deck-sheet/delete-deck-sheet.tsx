import type { ReactNode } from "react";
import styles from "./delete-deck-sheet.module.css";

export function DeleteDeckSheet({ children }: { children: ReactNode }) {
  return (
    <section className={styles.sheet} data-look="confirm">
      {children}
    </section>
  );
}
