import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CourseStartBar({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className="pt-1 pb-2 [&>a]:[box-shadow:0_8px_24px_rgba(37,37,37,0.06)]" {...markupTestId(testId)}>
      {children}
    </div>
  );
}
