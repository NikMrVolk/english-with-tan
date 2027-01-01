import type { ReactNode } from "react";
import Link from "next/link";
import { markupTestId } from "../markup-test-id";
import styles from "./catalog-course-row.module.css";

export function CatalogCourseRow({
  href,
  mark,
  testId,
  children,
}: {
  href: string;
  mark?: ReactNode;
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
    </Link>
  );
}
