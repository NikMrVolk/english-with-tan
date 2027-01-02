import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CourseAbout({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="flex flex-col gap-2 px-3 pt-1 pb-2"
      {...markupTestId(testId)}
    >
      {children}
    </div>
  );
}
