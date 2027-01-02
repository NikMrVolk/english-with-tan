import type { ReactNode } from "react";
import { cx } from "../cx";

export function Main({
  focus,
  children,
}: {
  focus?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "min-h-screen px-4 pt-5 desktop:p-8",
        focus
          ? "pb-[calc(28px+env(safe-area-inset-bottom))]"
          : "pb-[calc(var(--spacing-nav)+28px+env(safe-area-inset-bottom))]",
      )}
    >
      {children}
    </div>
  );
}
