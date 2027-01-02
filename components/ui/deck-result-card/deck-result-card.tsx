import type { ReactNode } from "react";

export function DeckResultCard({ children }: { children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5 rounded-3xl bg-card px-5 py-4.5 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]">
      {children}
    </section>
  );
}
