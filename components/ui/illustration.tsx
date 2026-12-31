import type { ReactNode } from "react";

export function Illustration({
  label,
  testId,
  children,
}: {
  label: string;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <svg
      className="lesson-art"
      viewBox="0 0 320 180"
      role="img"
      aria-label={label}
      data-testid={testId}
    >
      {children}
    </svg>
  );
}
