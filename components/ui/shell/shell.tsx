import type { ReactNode } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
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

export function Main({ children }: { children: ReactNode }) {
  return <div className={styles.main}>{children}</div>;
}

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
