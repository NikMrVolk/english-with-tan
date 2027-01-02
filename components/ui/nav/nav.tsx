import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

const LOOK_CLASS = {
  sidebar: "flex flex-col gap-1.5",
  bottom:
    "fixed inset-x-0 bottom-0 grid min-h-nav grid-cols-[repeat(5,1fr)] gap-1 border-t border-line bg-white px-2 pt-2.5 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(37,37,37,0.04)] desktop:hidden",
} as const;

export function Nav({
  look,
  testId,
  children,
}: {
  look: keyof typeof LOOK_CLASS;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <nav className={LOOK_CLASS[look]} {...markupTestId(testId)}>
      {children}
    </nav>
  );
}
