import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function DeckStudyQuiz({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <section
      className="rounded-28 bg-white p-5 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]"
      {...markupTestId(testId)}
    >
      <div className="grid grid-cols-[1fr_1fr] gap-3">{children}</div>
    </section>
  );
}
