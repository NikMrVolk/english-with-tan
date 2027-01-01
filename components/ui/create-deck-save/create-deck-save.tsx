import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./create-deck-save.module.css";

export function CreateDeckSave({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.bar} {...markupTestId(testId)}>
      {children}
    </div>
  );
}
