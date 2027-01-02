import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

const LOOK_CLASS = {
  page: "flex max-w-page flex-col gap-4",
  home: "flex max-w-page flex-col gap-1.5",
  cardsList:
    "flex max-w-page flex-col gap-2.5 pb-3 desktop:gap-4 desktop:pb-0",
  mistakes: "flex max-w-page flex-col gap-2 pb-2",
  hero: "flex flex-col gap-3",
  art: "grid min-h-70 flex-1 place-items-center pt-3 pb-2 desktop:min-h-80",
  section: "flex flex-col gap-3",
  grid: "grid grid-cols-[1fr_1fr] gap-3 desktop:grid-cols-[1fr_1fr_1fr] desktop:gap-4",
  lessons: "grid gap-3 pb-6 desktop:grid-cols-[1fr_1fr]",
  choices: "flex flex-col gap-3",
  lessonChoices: "grid grid-cols-[1fr_1fr] gap-2.5",
  letters: "flex flex-wrap gap-2.5",
  built: "flex min-h-14 flex-wrap gap-2.5 border-b-2 border-line pb-2",
  fallback: "flex flex-wrap gap-2.5",
  audio: "flex flex-wrap gap-2",
  tags: "flex flex-wrap gap-2",
  pair: "flex flex-col gap-1",
} as const;

export function Stack({
  look = "page",
  as: Tag = "div",
  testId,
  children,
}: {
  look?: keyof typeof LOOK_CLASS;
  as?: "div" | "section";
  testId?: string;
  children: ReactNode;
}) {
  return (
    <Tag className={LOOK_CLASS[look]} {...markupTestId(testId)}>
      {children}
    </Tag>
  );
}
