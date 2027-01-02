import type { ReactNode } from "react";
import { cx } from "../cx";

type LabelLook = "hidden" | "toolbar" | "lesson" | "mistakes" | "retry";

const LOOK_CLASS: Record<LabelLook, string> = {
  hidden: "text-[0px]",
  toolbar: "text-[0px] desktop:flex-1",
  lesson: "gap-1.5 text-sm",
  mistakes: "gap-1 text-13 desktop:gap-1.5 desktop:text-sm",
  retry: "gap-1 text-13",
};

export function Label({
  look,
  children,
}: {
  look: LabelLook;
  children: ReactNode;
}) {
  return (
    <label className={cx("flex flex-col", LOOK_CLASS[look])}>{children}</label>
  );
}
