import type { ReactNode } from "react";
import Link from "next/link";
import { markupTestId } from "../markup-test-id";
import styles from "./list-row.module.css";

export function ListRow({
  href,
  mark,
  trail,
  testId,
  children,
}: {
  href: string;
  mark?: ReactNode;
  trail?: ReactNode;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={styles.row} {...markupTestId(testId)}>
      {mark ? (
        <span className={styles.mark} aria-hidden="true">
          {mark}
        </span>
      ) : null}
      <div className={styles.body}>{children}</div>
      {trail ? <span className={styles.trail}>{trail}</span> : null}
    </Link>
  );
}
