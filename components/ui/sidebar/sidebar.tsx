import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./sidebar.module.css";

export function Sidebar({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <aside className={styles.sidebar} {...markupTestId(testId)}>
      {children}
    </aside>
  );
}
