import type { MouseEventHandler, ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import styles from "./button.module.css";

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
  | "audioSlow"
  | "sound";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: styles.primary,
  secondary: styles.secondary,
  text: styles.text,
  google: styles.google,
  back: styles.back,
  chip: styles.chip,
  quiz: styles.quiz,
  letter: styles.letter,
  builtLetter: styles.builtLetter,
  audio: styles.audio,
  audioSlow: styles.audioSlow,
  sound: cx(styles.secondary, styles.sound),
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
      data-variant={variant}
      data-selected={selected ? "true" : undefined}
      data-tone={tone}
      className={cx(
        VARIANT_CLASS[variant],
        selected && styles.selected,
        tone === "correct" && styles.correct,
        tone === "wrong" && styles.wrong,
      )}
      {...markupTestId(testId)}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
