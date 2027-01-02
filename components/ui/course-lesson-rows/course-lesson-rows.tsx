import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CourseLessonRows({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="grid gap-2.5 desktop:grid-cols-[1fr_1fr]"
      {...markupTestId(testId)}
    >
      {children}
    </div>
  );
}
