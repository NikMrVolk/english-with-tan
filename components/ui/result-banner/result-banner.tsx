import type { ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";

const TONE_CLASS = {
  correct: "bg-green-soft text-green-dark",
  wrong: "bg-danger-soft text-danger",
} as const;

export function ResultBanner({
  tone,
  testId,
  children,
}: {
  tone: keyof typeof TONE_CLASS;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "mt-auto flex flex-col gap-2 rounded-t-3xl px-4.5 pt-4 pb-5",
        TONE_CLASS[tone],
      )}
      {...markupTestId(testId)}
      role="status"
    >
      {children}
    </div>
  );
}
