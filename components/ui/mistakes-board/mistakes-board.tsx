import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function MistakesBoard({
  list,
  retry,
  testId,
}: {
  list: ReactNode;
  retry: ReactNode;
  testId?: string;
}) {
  return (
    <div
      className="flex flex-col gap-2 desktop:grid desktop:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)] desktop:items-start desktop:gap-4"
      {...markupTestId(testId)}
    >
      <div className="grid gap-2.5">{list}</div>
      <div className="-order-1 scroll-mb-[calc(var(--spacing-nav)+28px+env(safe-area-inset-bottom))] desktop:order-none">
        {retry}
      </div>
    </div>
  );
}
