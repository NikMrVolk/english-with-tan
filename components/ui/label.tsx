import type { ReactNode } from "react";
import { cx } from "./cx";

export function Label({
  look = "default",
  children,
}: {
  look?: "default" | "search";
  children: ReactNode;
}) {
  return (
    <label className={cx(look === "search" && "search-field")}>{children}</label>
  );
}
