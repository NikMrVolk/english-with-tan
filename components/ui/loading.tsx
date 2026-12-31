import type { ReactNode } from "react";

export function Loading({
  children = "Загружаем Learn E.",
}: {
  children?: ReactNode;
}) {
  return (
    <div className="learn-loading" data-testid="learn-loading">
      {children}
    </div>
  );
}
