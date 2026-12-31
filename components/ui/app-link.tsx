import type { MouseEventHandler, ReactNode } from "react";
import Link from "next/link";
import { cx } from "./cx";

export type AppLinkVariant =
  | "primary"
  | "secondary"
  | "text"
  | "nav"
  | "plain"
  | "course"
  | "deck";

export function AppLink({
  href,
  variant = "plain",
  active,
  navPlace = "sidebar",
  testId,
  onClick,
  children,
}: {
  href: string;
  variant?: AppLinkVariant;
  active?: boolean;
  navPlace?: "sidebar" | "bottom";
  testId?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
}) {
  const className =
    variant === "primary"
      ? "btn-primary"
      : variant === "secondary"
        ? "btn-secondary"
        : variant === "text"
          ? "text-link"
          : variant === "course"
            ? "course-card"
            : variant === "deck"
              ? "deck-card"
              : variant === "nav"
                ? cx(
                    navPlace === "bottom" ? "bottom-link" : "nav-link",
                    active && "is-active",
                  )
                : undefined;

  return (
    <Link
      href={href}
      className={className}
      data-testid={testId}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
