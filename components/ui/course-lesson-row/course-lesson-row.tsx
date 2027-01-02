import type { MouseEventHandler, ReactNode } from "react";
import Link from "next/link";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";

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
        "flex items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3.5",
        current ? "border-green bg-white" : "border-transparent bg-background",
      )}
      {...markupTestId(testId)}
      onClick={onClick}
    >
      <span
        className="grid size-10 flex-none place-items-center rounded-full bg-white font-bold text-green-dark"
        aria-hidden="true"
      >
        {mark}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <Typography as="h3" variant="rowTitle">
          {title}
        </Typography>
        <Typography variant="meta">{summary}</Typography>
        <Typography variant="meta">{taskCount}</Typography>
      </span>
      <span className="ml-auto flex-none text-13 font-semibold whitespace-nowrap text-green-dark">
        {completed ? <DoneMark /> : trail}
      </span>
    </Link>
  );
}
