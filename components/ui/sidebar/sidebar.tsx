import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function Sidebar({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <aside
      className="hidden min-h-screen flex-col gap-6 border-r border-line bg-white px-4.5 py-7 desktop:flex"
      {...markupTestId(testId)}
    >
      {children}
    </aside>
  );
}
