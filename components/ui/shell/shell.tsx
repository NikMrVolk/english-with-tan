import type { ReactNode } from "react";
import { cx } from "../cx";
import styles from "./shell.module.css";

export function Shell({
  children,
  focus,
}: {
  children: ReactNode;
  focus?: boolean;
}) {
  return (
    <div className={cx(styles.shell, focus && styles.focus)}>{children}</div>
  );
}
