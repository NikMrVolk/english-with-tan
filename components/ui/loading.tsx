import type { ReactNode } from "react";
import { markupTestId } from "./markup-test-id";

export function Loading({
  children = "Загружаем Learn E.",
}: {
  children?: ReactNode;
}) {
  return (
    <div className="learn-loading" {...markupTestId("learn-loading")}>
      {children}
    </div>
  );
}
