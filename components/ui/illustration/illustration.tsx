import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./illustration.module.css";

export function Illustration({
  label,
  testId,
  children,
}: {
  label: string;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 320 180"
      role="img"
      aria-label={label}
      {...markupTestId(testId)}
    >
      {children}
    </svg>
  );
}
