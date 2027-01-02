import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function DeleteDeckLayout({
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
      className="-mx-4 -mt-5 -mb-7 flex min-h-screen flex-col bg-night/42 desktop:-m-8"
      {...markupTestId(testId)}
    >
      <div className="mx-auto flex min-h-[calc(100dvh-48px)] w-full flex-1 flex-col px-4 pt-4 desktop:min-h-[calc(100vh-64px)] desktop:max-w-[420px] desktop:pt-6 desktop:pb-8">
        {back ? <div>{back}</div> : null}
        {children}
      </div>
    </div>
  );
}
