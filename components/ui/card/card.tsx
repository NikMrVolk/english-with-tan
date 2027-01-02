import type { FormEventHandler, ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

const LOOK_CLASS = {
  auth: "flex flex-1 flex-col gap-3.5 rounded-t-4xl bg-card px-6 pt-7 pb-[calc(28px+env(safe-area-inset-bottom))]",
  hero: "grid min-h-42 place-items-center px-6 pt-12 pb-9 text-white desktop:min-h-45",
  survey: "flex flex-1 flex-col gap-4.5",
  home: "flex flex-col gap-0.5 rounded-19 bg-card px-3.5 py-2.5 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]",
  lesson: "flex flex-col gap-3.5 rounded-3xl bg-card p-4.5 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]",
  preview: "flex flex-col gap-2.5 desktop:gap-3.5",
  related: "flex flex-col gap-2 rounded-3xl bg-green-soft p-3.5",
  complete: "flex flex-col gap-3 rounded-3xl bg-background px-4.5 py-5.5",
  empty:
    "flex flex-col items-center gap-3 rounded-19 bg-white px-4.5 py-7 text-center [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]",
} as const;

export function Card({
  look,
  as: Tag = "div",
  testId,
  onSubmit,
  children,
}: {
  look: keyof typeof LOOK_CLASS;
  as?: "div" | "section" | "article" | "form";
  testId?: string;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}) {
  if (Tag === "form") {
    return (
      <form
        className={LOOK_CLASS[look]}
        {...markupTestId(testId)}
        onSubmit={onSubmit}
      >
        {children}
      </form>
    );
  }

  return (
    <Tag className={LOOK_CLASS[look]} {...markupTestId(testId)}>
      {children}
    </Tag>
  );
}
