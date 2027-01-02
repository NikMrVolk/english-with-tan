import type { ReactNode } from "react";

export function DeckStudyLinks({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 [&>a]:w-full [&>p]:text-center">
      {children}
    </div>
  );
}
