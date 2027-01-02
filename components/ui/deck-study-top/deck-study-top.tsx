import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import { Progress } from "../progress";

export function DeckStudyTop({
  back,
  value,
  step,
  testId,
}: {
  back: ReactNode;
  value: number;
  step: string;
  testId?: string;
}) {
  return (
    <header
      className="grid min-h-10.5 grid-cols-[42px_1fr_auto] items-center gap-3"
      {...markupTestId(testId)}
    >
      {back}
      <div className="min-w-0">
        <Progress look="lesson" value={value} />
      </div>
      <p
        className="min-w-10.5 text-right text-base font-semibold tracking-snug text-ink"
        {...markupTestId("deck-progress")}
      >
        {step}
      </p>
    </header>
  );
}
