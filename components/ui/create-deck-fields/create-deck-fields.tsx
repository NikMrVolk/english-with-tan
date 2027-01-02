import type { ReactNode } from "react";

export function CreateDeckFields({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col gap-3 px-4 pt-2 pb-4 desktop:mx-auto desktop:w-full desktop:max-w-[420px]">
      {children}
    </div>
  );
}
