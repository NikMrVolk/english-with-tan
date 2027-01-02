import type { ReactNode } from "react";

export function DeckStudyActions({ children }: { children: ReactNode }) {
  return (
    <div className="mt-auto flex gap-2.5 [&>a]:flex-1 [&>button]:flex-1">
      {children}
    </div>
  );
}
