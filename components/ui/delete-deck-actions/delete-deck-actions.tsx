import type { ReactNode } from "react";

export function DeleteDeckActions({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-col gap-2.5">{children}</div>;
}
