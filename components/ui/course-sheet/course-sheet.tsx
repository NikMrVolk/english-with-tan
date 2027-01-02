import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CourseSheet({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <section
      className="flex flex-col gap-4 rounded-t-28 bg-white px-1 pt-2 pb-4"
      {...markupTestId(testId)}
    >
      {children}
    </section>
  );
}
