import type { ReactNode } from "react";

export function DeleteDeckCopy({
  title,
  text,
}: {
  title: ReactNode;
  text: ReactNode;
}) {
  return (
    <div className="flex w-full flex-col items-center gap-2 text-center">
      <h1 className="text-28 font-bold tracking-tighter text-ink">{title}</h1>
      <p className="max-w-[332px] text-sm font-medium text-muted">{text}</p>
    </div>
  );
}
