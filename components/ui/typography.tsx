import type { ReactNode } from "react";
import { cx } from "./cx";
import { markupTestId } from "./markup-test-id";

export type TypographyTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p";

export type TypographyVariant =
  | "title"
  | "lead"
  | "body"
  | "meta"
  | "error"
  | "brand"
  | "brandLight"
  | "surveyLead"
  | "note"
  | "banner"
  | "switch"
  | "kicker"
  | "prompt"
  | "term"
  | "definition"
  | "hint"
  | "flashHint"
  | "quiz"
  | "mic"
  | "status"
  | "deckMeta"
  | "sectionTitle";

const VARIANT_CLASS: Record<TypographyVariant, string | undefined> = {
  title: "page-title",
  lead: "page-lead",
  body: undefined,
  meta: "course-meta",
  error: "cards-error",
  brand: "brand-mark",
  brandLight: "brand-mark brand-mark-light",
  surveyLead: "survey-lead",
  note: "cards-note",
  banner: "save-banner",
  switch: "auth-switch",
  kicker: "lesson-kicker",
  prompt: "lesson-prompt",
  term: "flash-term",
  definition: "flash-definition",
  hint: "lesson-hint",
  flashHint: "flash-hint",
  quiz: "quiz-result",
  mic: "lesson-mic-error",
  status: "lesson-status",
  deckMeta: "deck-meta",
  sectionTitle: "page-title",
};

export function Typography({
  as: Tag = "p",
  variant = "body",
  testId,
  role,
  children,
}: {
  as?: TypographyTag;
  variant?: TypographyVariant;
  testId?: string;
  role?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      className={cx(VARIANT_CLASS[variant])}
      {...markupTestId(testId)}
      role={role}
      style={variant === "sectionTitle" ? { fontSize: 22 } : undefined}
    >
      {children}
    </Tag>
  );
}
