import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./nav.module.css";

export function Nav({
  look,
  testId,
  children,
}: {
  look: "sidebar" | "bottom";
  testId?: string;
  children: ReactNode;
}) {
  return (
    <nav
      className={look === "bottom" ? styles.bottom : styles.nav}
      {...markupTestId(testId)}
    >
      {children}
    </nav>
  );
}
