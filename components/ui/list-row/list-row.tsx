import type { ReactNode } from "react";
import Link from "next/link";
import { markupTestId } from "../markup-test-id";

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
    <Link
      href={href}
      className="flex items-center gap-3 rounded-19 bg-card px-4 py-3.5 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]"
      {...markupTestId(testId)}
    >
      {mark ? (
        <span
          className="grid size-11 flex-none place-items-center rounded-14 bg-green-soft font-bold text-green-dark"
          aria-hidden="true"
        >
          {mark}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-col gap-1">{children}</div>
      {trail ? (
        <span className="ml-auto flex-none text-13 font-semibold text-green-dark">
          {trail}
        </span>
      ) : null}
    </Link>
  );
}
