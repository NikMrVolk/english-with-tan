import type { ReactNode } from "react";

export function DeleteDeckSheet({ children }: { children: ReactNode }) {
  return (
    <section className="-mx-4 mt-auto flex flex-col items-center gap-3 rounded-t-28 bg-card px-5 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] text-center [box-shadow:0_8px_24px_rgba(37,37,37,0.06)] before:h-1.5 before:w-15 before:rounded-full before:bg-[#d9d9d9] before:content-[''] desktop:mx-auto desktop:mt-12 desktop:mb-auto desktop:w-full desktop:rounded-28 desktop:pb-5">
      {children}
    </section>
  );
}
