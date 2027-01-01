import type { ReactNode } from "react";
import styles from "./deck-result-card.module.css";

export function DeckResultCard({ children }: { children: ReactNode }) {
  return (
    <section className={styles.card} data-look="result">
      {children}
    </section>
  );
}
