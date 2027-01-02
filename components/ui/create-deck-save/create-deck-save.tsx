import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CreateDeckSave({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="sticky bottom-0 bg-white px-4 pt-4 pb-[calc(16px+env(safe-area-inset-bottom))] desktop:mx-auto desktop:w-full desktop:max-w-[420px]"
      {...markupTestId(testId)}
    >
      {children}
    </div>
  );
}
