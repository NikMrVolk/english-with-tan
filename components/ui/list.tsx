import type { ReactNode } from "react";

export function List({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <ul className="draft-list" data-testid={testId}>
      {children}
    </ul>
  );
}
