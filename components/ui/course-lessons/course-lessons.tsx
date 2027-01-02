import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CourseLessons({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2" {...markupTestId(testId)}>
      {children}
    </section>
  );
}
