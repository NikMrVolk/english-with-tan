import type { ReactNode } from "react";
import { cx } from "../cx";
import styles from "./create-deck-field.module.css";

export function CreateDeckField({
  label,
  showLabel = false,
  invalid = false,
  children,
}: {
  label: ReactNode;
  showLabel?: boolean;
  invalid?: boolean;
  children: ReactNode;
}) {
  return (
    <label
      className={cx(styles.field, showLabel && styles.shown)}
      data-invalid={invalid ? "true" : undefined}
    >
      <span className={styles.caption}>{label}</span>
      {children}
    </label>
  );
}
