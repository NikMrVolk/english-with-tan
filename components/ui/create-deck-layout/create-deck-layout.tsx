import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CreateDeckLayout({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="-mx-4 -mt-5 -mb-7 flex min-h-screen flex-col bg-background desktop:-m-8"
      {...markupTestId(testId)}
    >
      {children}
    </div>
  );
}
