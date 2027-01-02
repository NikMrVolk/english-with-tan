import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function DeckResultLayout({
  testId,
  back,
  children,
}: {
  testId?: string;
  back?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className="-mx-4 -mt-5 -mb-7 flex min-h-screen flex-col bg-background desktop:-m-8"
      {...markupTestId(testId)}
    >
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col gap-4 px-4 pt-4 pb-5 desktop:min-h-[calc(100vh-64px)] desktop:max-w-[480px] desktop:pt-6 desktop:pb-8">
        {back ? <div>{back}</div> : null}
        {children}
      </div>
    </div>
  );
}
