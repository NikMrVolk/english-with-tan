import type { ReactNode } from "react";
import { cx } from "../cx";
import styles from "./label.module.css";

export function Label({
  look = "default",
  children,
}: {
  look?: "default" | "search";
  children: ReactNode;
}) {
  return (
    <label className={cx(look === "search" && styles.search)} data-look={look}>
      {children}
    </label>
  );
}
