import type { ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";

const LOOK_CLASS = {
  lesson: "max-h-[148px] w-full object-contain desktop:max-h-none",
  complete: "w-[min(240px,70%)] self-center",
} as const;

export type IllustrationLook = keyof typeof LOOK_CLASS;

export function Illustration({
  label,
  look,
  testId,
  children,
}: {
  label: string;
  look: IllustrationLook;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <svg
      className={cx(
        "h-auto rounded-3xl bg-white [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]",
        LOOK_CLASS[look],
      )}
      viewBox="0 0 320 180"
      role="img"
      aria-label={label}
      {...markupTestId(testId)}
    >
      {children}
    </svg>
  );
}
