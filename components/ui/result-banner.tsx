import type { ReactNode } from "react";
import { cx } from "./cx";
import { markupTestId } from "./markup-test-id";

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
      {...markupTestId(testId)}
      role="status"
    >
      {children}
    </div>
  );
}
