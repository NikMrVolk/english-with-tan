import type { ReactNode } from "react";
import { markupTestId } from "./markup-test-id";

const LOOK_CLASS = {
  onboarding: "onboarding-screen",
  auth: "auth-screen",
  survey: "survey-screen",
  lesson: "lesson-screen",
  complete: "lesson-complete",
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
