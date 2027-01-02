import type { ReactNode } from "react";

export function DeckStudyTools({ children }: { children: ReactNode }) {
  return <div className="mt-auto mb-2 flex justify-center gap-4">{children}</div>;
}
