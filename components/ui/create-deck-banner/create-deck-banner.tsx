import type { ReactNode } from "react";

export function CreateDeckBanner({ children }: { children: ReactNode }) {
  return (
    <div className="mx-4 mb-2 empty:hidden desktop:mx-auto desktop:w-[min(calc(100%-32px),388px)]">
      {children}
    </div>
  );
}
