import type { ReactNode } from "react";
import { markupTestId } from "./markup-test-id";
import { Progress } from "./progress";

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
    <div className="lesson-header" {...markupTestId(testId)}>
      {back}
      <div className="lesson-header-progress">
        <Progress look="lesson" value={value} />
      </div>
      {aside}
    </div>
  );
}
