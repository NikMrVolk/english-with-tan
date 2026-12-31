import type { ReactNode } from "react";
import Link from "next/link";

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
    <Link href={href} className="list-row" data-testid={testId}>
      {mark ? (
        <span className="list-row-mark" aria-hidden="true">
          {mark}
        </span>
      ) : null}
      <div className="list-row-body">{children}</div>
      {trail ? <span className="list-row-trail">{trail}</span> : null}
    </Link>
  );
}
