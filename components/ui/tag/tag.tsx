import type { ReactNode } from "react";
import { cx } from "../cx";

const TONE_CLASS = {
  amber: "bg-[#f4b43e] text-night",
  green: "bg-green text-white",
} as const;

export function Tag({
  tone,
  children,
}: {
  tone: keyof typeof TONE_CLASS;
  children: ReactNode;
}) {
  return (
    <p
      className={cx(
        "inline-flex min-h-8 items-center rounded-full px-3 text-13 font-bold",
        TONE_CLASS[tone],
      )}
    >
      {children}
    </p>
  );
}
