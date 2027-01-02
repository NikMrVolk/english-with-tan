import type { ReactNode } from "react";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen desktop:grid desktop:grid-cols-[240px_1fr]">
      {children}
    </div>
  );
}
