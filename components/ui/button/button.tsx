import type { MouseEventHandler, ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import { pillClass, type PillSize } from "../pill-class";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "danger"
  | "google"
  | "back"
  | "icon"
  | "textCenter"
  | "textMuted"
  | "textStrong"
  | "surveyOption"
  | "filter"
  | "lessonChoice"
  | "quiz"
  | "letter"
  | "builtLetter"
  | "audio"
  | "audioSlow"
  | "sound";

const LETTER_CLASS =
  "min-h-12 min-w-11 cursor-pointer rounded-14 border-none px-3 text-lg font-bold";

const AUDIO_CLASS =
  "min-h-12 w-12 min-w-12 cursor-pointer self-start rounded-[999px] border-none font-bold text-white";

const IDLE_CLASS: Partial<Record<ButtonVariant, string>> = {
  surveyOption: "border-transparent bg-[#f4f3f6] font-medium text-[#3a3842]",
  filter: "bg-white",
  lessonChoice: "bg-green-soft",
  quiz: "border-line bg-white",
};

const SELECTED_CLASS: Partial<Record<ButtonVariant, string>> = {
  surveyOption: "border-green bg-[#eef8ef] font-bold text-green-dark",
  filter: "bg-green text-white",
  lessonChoice: "bg-green font-semibold text-white",
};

const TONE_CLASS = {
  correct: "border-green bg-green-soft font-semibold text-green-dark",
  wrong: "border-danger-line bg-danger-soft",
} as const;

function variantClass(variant: ButtonVariant, size: PillSize): string {
  switch (variant) {
    case "primary":
    case "secondary":
    case "danger":
      return pillClass(variant, size);
    case "sound":
      return pillClass("secondary", "sound");
    case "google":
      return "inline-flex min-h-13 min-w-[220px] cursor-pointer items-center justify-center gap-2 self-center rounded-2xl border-none bg-field px-5 text-base font-semibold text-foreground before:grid before:size-5.5 before:place-items-center before:rounded-[999px] before:bg-white before:text-sm before:font-bold before:text-[#4285f4] before:content-['G']";
    case "back":
      return "size-10 flex-none cursor-pointer rounded-[999px] border-none bg-white text-28 leading-none text-foreground shadow-[0_2px_10px_rgba(37,37,37,0.08)]";
    case "icon":
      return "grid size-10.5 flex-none cursor-pointer place-items-center rounded-[999px] border-none bg-white text-foreground [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]";
    case "textCenter":
      return "min-h-8 cursor-pointer self-center border-none text-green-dark";
    case "textMuted":
      return "cursor-pointer self-end border-none text-sm font-medium text-muted";
    case "textStrong":
      return "cursor-pointer self-end border-none text-sm font-semibold text-green";
    case "surveyOption":
      return "min-h-14 cursor-pointer rounded-[999px] border-2 px-4.5 py-3.5 text-base";
    case "filter":
      return "min-h-8 flex-none cursor-pointer rounded-[999px] border-none px-3 py-1.5 text-13 font-semibold [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]";
    case "lessonChoice":
      return "min-h-22 cursor-pointer rounded-20 border-none px-3.5 py-3 text-base";
    case "quiz":
      return "min-h-22 cursor-pointer rounded-19 border px-3 py-3.5 text-base [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]";
    case "letter":
      return cx(LETTER_CLASS, "bg-green-soft text-ink disabled:opacity-28");
    case "builtLetter":
      return cx(LETTER_CLASS, "bg-[#d9f8e4] text-[#1f7a3a]");
    case "audio":
      return cx(AUDIO_CLASS, "bg-green");
    case "audioSlow":
      return cx(AUDIO_CLASS, "bg-green-dark");
  }
}

function stateClass(
  variant: ButtonVariant,
  selected?: boolean,
  tone?: "correct" | "wrong",
): string | undefined {
  if (tone) {
    return TONE_CLASS[tone];
  }
  return selected ? SELECTED_CLASS[variant] : IDLE_CLASS[variant];
}

export function Button({
  variant = "primary",
  size = "regular",
  type = "button",
  disabled,
  selected,
  tone,
  atBottom,
  testId,
  onClick,
  children,
}: {
  variant?: ButtonVariant;
  size?: PillSize;
  type?: "button" | "submit";
  disabled?: boolean;
  selected?: boolean;
  tone?: "correct" | "wrong";
  atBottom?: boolean;
  testId?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  children: ReactNode;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cx(
        variantClass(variant, size),
        stateClass(variant, selected, tone),
        atBottom && "mt-auto",
      )}
      {...markupTestId(testId)}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
