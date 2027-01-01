import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./delete-deck-layout.module.css";

export function DeleteDeckLayout({
  testId,
  back,
  children,
}: {
  testId?: string;
  back?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.screen} {...markupTestId(testId)}>
      <div className={styles.inner}>
        {back ? <div className={styles.back}>{back}</div> : null}
        {children}
      </div>
    </div>
  );
}
