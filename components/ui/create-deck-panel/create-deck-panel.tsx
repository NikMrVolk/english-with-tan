import type { ReactNode } from "react";

export function CreateDeckPanel({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-20 bg-card p-4 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]">
      {children}
    </div>
  );
}
