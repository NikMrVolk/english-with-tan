import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function MistakesRetryCard({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <section
      className="flex flex-col gap-1 rounded-19 bg-card px-3 pt-2.5 pb-3 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]"
      {...markupTestId(testId)}
    >
      {children}
    </section>
  );
}
