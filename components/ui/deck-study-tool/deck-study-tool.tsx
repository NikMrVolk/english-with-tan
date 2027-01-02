import type { MouseEventHandler, ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";

type DeckStudyToolLook = "sound" | "flip";

const LOOK_CLASS: Record<DeckStudyToolLook, string> = {
  sound: "icon-deck-sound",
  flip: "icon-deck-flip",
};

export function DeckStudyTool({
  look,
  testId,
  onClick,
  children,
}: {
  look: DeckStudyToolLook;
  testId?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={cx(
        "relative size-14 min-h-14 min-w-14 flex-none cursor-pointer rounded-[999px] border-none bg-[#2f80ed]",
        LOOK_CLASS[look],
      )}
      {...markupTestId(testId)}
      onClick={onClick}
    >
      <span className="absolute size-px overflow-hidden [clip:rect(0,0,0,0)]">
        {children}
      </span>
    </button>
  );
}
