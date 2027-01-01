import type { MouseEventHandler, ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import styles from "./deck-study-tool.module.css";

export function DeckStudyTool({
  look,
  testId,
  onClick,
  children,
}: {
  look: "sound" | "flip";
  testId?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={cx(
        styles.tool,
        look === "sound" && styles.sound,
        look === "flip" && styles.flip,
      )}
      data-look={look}
      {...markupTestId(testId)}
      onClick={onClick}
    >
      <span className={styles.label}>{children}</span>
    </button>
  );
}
