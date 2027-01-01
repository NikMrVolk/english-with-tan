import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./mistakes-retry-card.module.css";

export function MistakesRetryCard({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.card} {...markupTestId(testId)}>
      {children}
    </section>
  );
}
