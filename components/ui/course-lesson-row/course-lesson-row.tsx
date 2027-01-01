import type { MouseEventHandler, ReactNode } from "react";
import Link from "next/link";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";
import styles from "./course-lesson-row.module.css";

function DoneMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" fill="#27ae60" />
      <path
        d="M8 12.2 10.6 15 16 9.5"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CourseLessonRow({
  href,
  mark,
  title,
  summary,
  taskCount,
  trail,
  current,
  completed,
  testId,
  onClick,
}: {
  href: string;
  mark: string;
  title: string;
  summary: string;
  taskCount: string;
  trail: ReactNode;
  current?: boolean;
  completed?: boolean;
  testId?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <Link
      href={href}
      className={cx(
        styles.row,
        current && styles.current,
        completed && styles.done,
      )}
      {...markupTestId(testId)}
      onClick={onClick}
    >
      <span className={styles.mark} aria-hidden="true">
        {mark}
      </span>
      <span className={styles.body}>
        <Typography as="h3">{title}</Typography>
        <Typography variant="meta">{summary}</Typography>
        <Typography variant="meta">{taskCount}</Typography>
      </span>
      <span className={styles.trail}>{completed ? <DoneMark /> : trail}</span>
    </Link>
  );
}
