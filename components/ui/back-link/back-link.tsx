import type { ReactNode } from "react";
import Link from "next/link";
import { markupTestId } from "../markup-test-id";

type BackLinkLook = "round" | "square" | "inline" | "inlineLight";

const LOOK_CLASS: Record<BackLinkLook, string> = {
  round:
    "relative grid size-10.5 place-items-center rounded-full bg-white text-night [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]",
  square:
    "relative grid size-10.5 place-items-center rounded-14 bg-white font-semibold text-night [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]",
  inline: "inline-flex min-h-11 items-center gap-1.5 px-1 text-foreground",
  inlineLight:
    "inline-flex min-h-11 items-center gap-1.5 px-1 font-semibold text-white",
};

export function BackLink({
  href,
  look,
  icon = "←",
  testId,
  children,
}: {
  href: string;
  look: BackLinkLook;
  icon?: string;
  testId?: string;
  children: ReactNode;
}) {
  const iconOnly = look === "round" || look === "square";

  return (
    <Link href={href} className={LOOK_CLASS[look]} {...markupTestId(testId)}>
      <span
        className={iconOnly ? "text-22 leading-none" : undefined}
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className={iconOnly ? "sr-only" : undefined}>{children}</span>
    </Link>
  );
}
