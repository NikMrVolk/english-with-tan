import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CatalogScreen({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="flex max-w-page flex-col gap-3.5 pb-3 desktop:pb-0"
      {...markupTestId(testId)}
    >
      {children}
    </div>
  );
}
