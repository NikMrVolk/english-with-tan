import type { ReactNode } from "react";
import { markupTestId } from "./markup-test-id";

export function List({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <ul className="draft-list" {...markupTestId(testId)}>
      {children}
    </ul>
  );
}
