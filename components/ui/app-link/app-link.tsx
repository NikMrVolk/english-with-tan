import type { MouseEventHandler, ReactNode } from "react";
import Link from "next/link";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import { pillClass, type PillSize } from "../pill-class";

export type AppLinkVariant =
  | "primary"
  | "secondary"
  | "text"
  | "textStart"
  | "textCenter"
  | "textMuted"
  | "textSmall"
  | "textWide"
  | "inline"
  | "nav"
  | "deck"
  | "back"
  | "icon";

function navClass(navPlace: "sidebar" | "bottom", active?: boolean): string {
  if (navPlace === "bottom") {
    return cx(
      "flex flex-col items-center gap-1 text-11",
      active ? "font-semibold text-green-dark" : "text-muted",
    );
  }
  return cx(
    "flex items-center gap-2.5 rounded-14 px-3.5 py-3",
    active ? "bg-green-soft font-semibold text-green-dark" : "text-muted",
  );
}

function linkClass(
  variant: AppLinkVariant,
  size: PillSize,
  navPlace: "sidebar" | "bottom",
  active?: boolean,
): string {
  switch (variant) {
    case "primary":
    case "secondary":
      return pillClass(variant, size);
    case "text":
      return "self-end text-green-dark";
    case "textStart":
      return "self-start text-green-dark";
    case "textCenter":
      return "self-center text-sm font-semibold text-green-dark";
    case "textMuted":
      return "self-start text-13 font-medium text-muted";
    case "textSmall":
      return "self-start text-13 text-green-dark";
    case "textWide":
      return "w-full text-green-dark";
    case "inline":
      return "font-bold text-green-dark";
    case "nav":
      return navClass(navPlace, active);
    case "deck":
      return "flex min-h-34 flex-col gap-1 rounded-2xl bg-card px-3.5 py-3 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)] desktop:min-h-[155px] desktop:gap-1.5 desktop:p-4";
    case "back":
      return "inline-flex min-h-11 min-w-11 items-center justify-center self-center rounded-14 bg-background text-22 leading-none text-foreground";
    case "icon":
      return "grid size-10.5 place-items-center rounded-full bg-white text-foreground [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]";
  }
}

export function AppLink({
  href,
  variant,
  size = "regular",
  active,
  navPlace = "sidebar",
  raised,
  atBottom,
  testId,
  onClick,
  children,
}: {
  href: string;
  variant: AppLinkVariant;
  size?: PillSize;
  active?: boolean;
  navPlace?: "sidebar" | "bottom";
  raised?: boolean;
  atBottom?: boolean;
  testId?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cx(
        linkClass(variant, size, navPlace, active),
        raised && "[box-shadow:0_8px_24px_rgba(37,37,37,0.06)]",
        atBottom && "mt-auto",
      )}
      {...markupTestId(testId)}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
