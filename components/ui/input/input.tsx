import type { ChangeEventHandler } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";

type InputLook =
  | "auth"
  | "catalogSearch"
  | "cardsSearch"
  | "lesson"
  | "mistakes"
  | "retry"
  | "deck"
  | "deckPanel";

const PILL_CLASS = "rounded-[999px] border-none bg-white text-base [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]";

const SEARCH_CLASS = cx(PILL_CLASS, "min-h-14 w-full pr-4.5 pl-[46px]");

const DECK_CLASS =
  "min-h-13 w-full rounded-2xl bg-white px-4 text-base text-foreground placeholder:text-[#9b99a3]";

const LOOK_CLASS: Record<InputLook | "deckInvalid", string> = {
  auth: "min-h-13.5 rounded-2xl border-none bg-field px-4 text-base text-foreground placeholder:text-[#9a97a3]",
  catalogSearch: cx(
    SEARCH_CLASS,
    "icon-catalog-search placeholder:text-[#9a96a3]",
  ),
  cardsSearch: cx(SEARCH_CLASS, "icon-cards-search"),
  lesson: cx(PILL_CLASS, "min-h-14 px-4.5"),
  mistakes: cx(PILL_CLASS, "min-h-11 px-4.5 desktop:min-h-14"),
  retry: cx(PILL_CLASS, "min-h-10 px-4.5"),
  deck: cx(DECK_CLASS, "border-none [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]"),
  deckInvalid: cx(
    DECK_CLASS,
    "border-none [box-shadow:0_0_0_1px_#e7b4b4,0_8px_24px_rgba(37,37,37,0.06)]",
  ),
  deckPanel: cx(DECK_CLASS, "border border-line"),
};

export function Input({
  look,
  invalid,
  type,
  name,
  value,
  placeholder,
  disabled,
  autoComplete,
  testId,
  onChange,
}: {
  look: InputLook;
  invalid?: boolean;
  type?: string;
  name?: string;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  autoComplete?: string;
  testId?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
}) {
  return (
    <input
      className={cx(
        look === "deck" && invalid ? LOOK_CLASS.deckInvalid : LOOK_CLASS[look],
        invalid && look === "deckPanel" && "[box-shadow:0_0_0_1px_#e7b4b4]",
        invalid && look !== "deck" && look !== "deckPanel" &&
          "ring-1 ring-danger-line",
      )}
      type={type}
      name={name}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      autoComplete={autoComplete}
      {...markupTestId(testId)}
      onChange={onChange}
    />
  );
}
