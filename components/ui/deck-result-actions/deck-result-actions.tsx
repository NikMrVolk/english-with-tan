import type { ReactNode } from "react";

export function DeckResultActions({ children }: { children: ReactNode }) {
  return <div className="mt-auto flex flex-col gap-2.5 pt-3">{children}</div>;
}
