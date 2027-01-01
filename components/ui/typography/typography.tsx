import type { ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import styles from "./typography.module.css";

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
  title: styles.title,
  lead: styles.lead,
  body: undefined,
  meta: styles.meta,
  error: styles.error,
  brand: styles.brand,
  brandLight: styles.brandLight,
  surveyLead: styles.surveyLead,
  note: styles.note,
  banner: styles.banner,
  switch: styles.switch,
  kicker: styles.kicker,
  prompt: styles.prompt,
  term: styles.term,
  definition: styles.definition,
  hint: styles.hint,
  flashHint: styles.flashHint,
  quiz: styles.quiz,
  mic: styles.mic,
  status: styles.status,
  deckMeta: styles.deckMeta,
  sectionTitle: styles.title,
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
      data-variant={variant}
      {...markupTestId(testId)}
      role={role}
      style={variant === "sectionTitle" ? { fontSize: 22 } : undefined}
    >
      {children}
    </Tag>
  );
}
