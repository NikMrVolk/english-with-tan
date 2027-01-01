import type { MouseEventHandler, ReactNode } from "react";
import Link from "next/link";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import styles from "./app-link.module.css";

export type AppLinkVariant =
  | "primary"
  | "secondary"
  | "text"
  | "textStart"
  | "nav"
  | "plain"
  | "course"
  | "deck"
  | "back";

function linkClassName(
  variant: AppLinkVariant,
  navPlace: "sidebar" | "bottom",
  active?: boolean,
) {
  if (variant === "primary") {
    return styles.primary;
  }
  if (variant === "secondary") {
    return styles.secondary;
  }
  if (variant === "text") {
    return styles.text;
  }
  if (variant === "textStart") {
    return styles.textStart;
  }
  if (variant === "back") {
    return styles.back;
  }
  if (variant === "course") {
    return styles.course;
  }
  if (variant === "deck") {
    return styles.deck;
  }
  if (variant === "nav") {
    if (navPlace === "bottom") {
      return cx(styles.bottom, active && styles.active);
    }
    return cx(styles.nav, active && styles.active);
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
      data-variant={variant}
      {...markupTestId(testId)}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
