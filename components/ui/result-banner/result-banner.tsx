import type { ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import styles from "./result-banner.module.css";

export function ResultBanner({
  tone,
  testId,
  children,
}: {
  tone: "correct" | "wrong";
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        styles.banner,
        tone === "correct" && styles.correct,
        tone === "wrong" && styles.wrong,
      )}
      {...markupTestId(testId)}
      role="status"
    >
      {children}
    </div>
  );
}
