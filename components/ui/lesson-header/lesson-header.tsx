import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import { Progress } from "../progress";

export function LessonHeader({
  back,
  value,
  aside,
  testId,
}: {
  back: ReactNode;
  value: number;
  aside?: ReactNode;
  testId?: string;
}) {
  return (
    <div className="flex items-center gap-3" {...markupTestId(testId)}>
      {back}
      <div className="min-w-0 flex-1">
        <Progress look="lesson" value={value} />
      </div>
      {aside}
    </div>
  );
}
