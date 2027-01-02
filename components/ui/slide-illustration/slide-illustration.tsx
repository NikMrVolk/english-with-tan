import type { ReactNode } from "react";

export function SlideIllustration({ children }: { children: ReactNode }) {
  return (
    <svg
      className="h-auto w-[min(320px,86vw)]"
      viewBox="0 0 320 280"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
