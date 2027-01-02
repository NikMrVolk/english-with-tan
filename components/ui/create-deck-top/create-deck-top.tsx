import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CreateDeckTop({
  title,
  count,
  back,
  testId,
}: {
  title: string;
  count: string;
  back: ReactNode;
  testId?: string;
}) {
  return (
    <header
      className="grid min-h-[74px] grid-cols-[42px_1fr_auto] items-center gap-3 px-4 pt-4 pb-2 desktop:mx-auto desktop:w-full desktop:max-w-[420px]"
      {...markupTestId(testId)}
    >
      {back}
      <h1 className="text-center text-lg tracking-tight">{title}</h1>
      <p
        className="min-w-10.5 text-right text-sm font-semibold text-ink"
        {...markupTestId("create-deck-count")}
      >
        {count}
      </p>
    </header>
  );
}
