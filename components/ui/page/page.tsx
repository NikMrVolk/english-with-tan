import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

const LOOK_CLASS = {
  onboarding:
    "flex min-h-dvh flex-col bg-white px-6 pt-7 pb-8 desktop:mx-auto desktop:max-w-[480px] desktop:pt-12",
  auth: "flex min-h-screen flex-col bg-[#49d978] desktop:mx-auto desktop:max-w-[420px] desktop:[box-shadow:0_8px_24px_rgba(37,37,37,0.06)]",
  survey:
    "relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-5.5 bg-white px-4 pt-4 pb-5 desktop:py-8",
  lesson:
    "mx-auto flex min-h-[calc(100dvh-48px)] w-full max-w-[420px] flex-col gap-3 desktop:min-h-[calc(100dvh-64px)] desktop:max-w-[520px] desktop:gap-4 desktop:pb-3",
} as const;

export function Page({
  look,
  testId,
  children,
}: {
  look: keyof typeof LOOK_CLASS;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className={LOOK_CLASS[look]} {...markupTestId(testId)}>
      {children}
    </div>
  );
}
