import type { ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";

export type TypographyTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p";

export type TypographyVariant =
  | "body"
  | "title"
  | "catalogTitle"
  | "mistakesTitle"
  | "sectionTitle"
  | "sectionHeading"
  | "cardTitle"
  | "rowTitle"
  | "rowText"
  | "tileTitle"
  | "tileMeta"
  | "tileProgress"
  | "lead"
  | "catalogLead"
  | "cardsLead"
  | "mistakesLead"
  | "authLead"
  | "resultLead"
  | "meta"
  | "note"
  | "authNote"
  | "kicker"
  | "hint"
  | "status"
  | "step"
  | "switch"
  | "brand"
  | "brandLight"
  | "lessonPrompt"
  | "retryPrompt"
  | "retryKicker"
  | "retryNote"
  | "retryError"
  | "term"
  | "studyTerm"
  | "definition"
  | "flashHint"
  | "quiz"
  | "error"
  | "mic"
  | "banner"
  | "bannerDanger";

const TERM_CLASS = "text-40 leading-[1.15] tracking-tighter";

const VARIANT_CLASS: Record<TypographyVariant, string> = {
  body: "",
  title: "text-28 tracking-tighter",
  catalogTitle: "text-22 font-bold tracking-tight desktop:text-28",
  mistakesTitle: "text-2xl tracking-tighter desktop:text-28",
  sectionTitle: "text-22 tracking-tighter",
  sectionHeading: "text-lg tracking-tight",
  cardTitle: "text-lg",
  rowTitle: "text-base tracking-snug",
  rowText: "text-13 leading-[1.4] text-muted",
  tileTitle: "text-base leading-tight font-bold tracking-snug",
  tileMeta: "text-xs font-medium text-muted",
  tileProgress: "text-xs font-semibold text-green-dark",
  lead: "text-muted",
  catalogLead: "text-sm text-muted desktop:text-base",
  cardsLead:
    "text-sm leading-[1.35] text-muted desktop:text-base desktop:leading-normal",
  mistakesLead:
    "text-13 leading-[1.35] text-muted desktop:text-base desktop:leading-normal",
  authLead: "mb-2 text-center text-15 leading-[1.45] text-muted",
  resultLead: "text-lg font-bold",
  meta: "text-muted",
  note: "text-muted",
  authNote: "mt-1.5 text-center text-sm text-muted",
  kicker: "text-muted",
  hint: "text-muted",
  status: "text-muted",
  step: "min-w-11 text-right text-13 font-semibold text-muted",
  switch: "mt-2 text-center text-sm text-muted",
  brand: "font-bold tracking-tight text-green-dark",
  brandLight: "text-4xl font-bold tracking-tighter text-white",
  lessonPrompt:
    "text-32 leading-[1.15] tracking-tighter text-ink desktop:text-4xl",
  retryPrompt:
    "text-xl leading-[1.2] tracking-tight desktop:text-32 desktop:leading-tight",
  retryKicker: "text-13 text-muted",
  retryNote: "text-13 leading-[1.3] text-muted",
  retryError: "text-13 leading-[1.3] text-danger",
  term: TERM_CLASS,
  studyTerm: cx(TERM_CLASS, "mt-auto"),
  definition: "text-2xl text-[#1f6b4a]",
  flashHint: "text-[#3d6d66]",
  quiz: "font-semibold",
  error: "text-danger",
  mic: "rounded-14 bg-warn-soft px-3.5 py-3 text-warn",
  banner: "rounded-14 bg-warn-soft px-3.5 py-3 text-warn",
  bannerDanger: "rounded-2xl bg-danger-soft px-4 py-3.5 text-danger",
};

export function Typography({
  as: Tag = "p",
  variant = "body",
  align,
  atBottom,
  testId,
  role,
  children,
}: {
  as?: TypographyTag;
  variant?: TypographyVariant;
  align?: "center";
  atBottom?: boolean;
  testId?: string;
  role?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      className={cx(
        VARIANT_CLASS[variant],
        align === "center" && "text-center",
        atBottom && "mt-auto",
      )}
      {...markupTestId(testId)}
      role={role}
    >
      {children}
    </Tag>
  );
}
