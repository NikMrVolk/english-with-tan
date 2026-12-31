import type { ReactNode } from "react";

const LOOK_CLASS = {
  onboarding: "onboarding-actions",
  toolbar: "cards-toolbar",
  cards: "cards-row",
  survey: "survey-top",
  lesson: "lesson-top",
} as const;

export function Row({
  look,
  children,
}: {
  look: keyof typeof LOOK_CLASS;
  children: ReactNode;
}) {
  return <div className={LOOK_CLASS[look]}>{children}</div>;
}
