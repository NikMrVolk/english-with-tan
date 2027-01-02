import type { ReactNode } from "react";
import { cx } from "../cx";

export function CreateDeckField({
  label,
  showLabel = false,
  children,
}: {
  label: ReactNode;
  showLabel?: boolean;
  children: ReactNode;
}) {
  return (
    <label
      className={cx(
        "flex flex-col gap-1.5 text-sm",
        showLabel && "text-muted",
      )}
    >
      <span className={showLabel ? undefined : "sr-only"}>{label}</span>
      {children}
    </label>
  );
}
