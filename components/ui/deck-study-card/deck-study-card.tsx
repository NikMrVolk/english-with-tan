import type { ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";

const LOOK_CLASS = {
  study:
    "min-h-[calc(100dvh-196px)] flex-1 rounded-4xl bg-[#a8ddd4] px-5 pt-7 pb-6 desktop:min-h-[calc(100vh-220px)]",
  quiz: "rounded-28 bg-white px-5 py-6 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]",
} as const;

export function DeckStudyCard({
  look,
  testId,
  children,
}: {
  look: keyof typeof LOOK_CLASS;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cx("flex flex-col gap-3.5 text-center", LOOK_CLASS[look])}
      {...markupTestId(testId)}
    >
      {children}
    </section>
  );
}
