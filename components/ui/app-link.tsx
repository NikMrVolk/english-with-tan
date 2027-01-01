import type { MouseEventHandler, ReactNode } from "react";
import Link from "next/link";
import { cx } from "./cx";
import { markupTestId } from "./markup-test-id";

export type AppLinkVariant =
  | "primary"
  | "secondary"
  | "text"
  | "nav"
  | "plain"
  | "course"
  | "deck";

function linkClassName(
  variant: AppLinkVariant,
  navPlace: "sidebar" | "bottom",
  active?: boolean,
) {
  if (variant === "primary") {
    return "btn-primary";
  }
  if (variant === "secondary") {
    return "btn-secondary";
  }
  if (variant === "text") {
    return "text-link";
  }
  if (variant === "course") {
    return "course-card";
  }
  if (variant === "deck") {
    return "deck-card";
  }
  if (variant === "nav") {
    if (navPlace === "bottom") {
      return cx("bottom-link", active && "is-active");
    }
    return cx("nav-link", active && "is-active");
  }
  return undefined;
}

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
  return (
    <Link
      href={href}
      className={linkClassName(variant, navPlace, active)}
      {...markupTestId(testId)}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
