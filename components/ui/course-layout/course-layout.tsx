import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CourseLayout({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="flex max-w-[720px] flex-col gap-4 pb-6 desktop:pb-2"
      {...markupTestId(testId)}
    >
      {children}
    </div>
  );
}
