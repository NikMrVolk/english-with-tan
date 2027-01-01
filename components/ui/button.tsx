import type { MouseEventHandler, ReactNode } from "react";
import { cx } from "./cx";
import { markupTestId } from "./markup-test-id";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "text"
  | "google"
  | "back"
  | "chip"
  | "quiz"
  | "letter"
  | "builtLetter"
  | "audio"
  | "sound";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  text: "text-link",
  google: "btn-google",
  back: "survey-back",
  chip: "choice-chip",
  quiz: "quiz-choice",
  letter: "lesson-letter",
  builtLetter: "lesson-built-letter",
  audio: "lesson-audio",
  sound: "btn-secondary sound-button",
};

export function Button({
  variant = "primary",
  type = "button",
  disabled,
  selected,
  tone,
  testId,
  onClick,
  children,
}: {
  variant?: ButtonVariant;
  type?: "button" | "submit";
  disabled?: boolean;
  selected?: boolean;
  tone?: "correct" | "wrong";
  testId?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  children: ReactNode;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cx(
        VARIANT_CLASS[variant],
        selected && "is-selected",
        tone === "correct" && "is-correct",
        tone === "wrong" && "is-wrong",
      )}
      {...markupTestId(testId)}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
