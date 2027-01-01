import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./list.module.css";

export function List({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <ul className={styles.list} {...markupTestId(testId)}>
      {children}
    </ul>
  );
}
