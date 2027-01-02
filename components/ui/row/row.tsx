import type { ReactNode } from "react";

const LOOK_CLASS = {
  onboarding: "mt-6 flex flex-col gap-2.5",
  toolbar: "flex flex-col gap-3 desktop:flex-row desktop:items-end",
  survey: "flex min-h-10 items-center gap-3",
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
