import type { ReactNode } from "react";
import { cx } from "./cx";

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
        "result-banner",
        tone === "correct" && "is-correct",
        tone === "wrong" && "is-wrong",
      )}
      data-testid={testId}
      role="status"
    >
      {children}
    </div>
  );
}
