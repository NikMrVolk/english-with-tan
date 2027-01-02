import { cx } from "./cx";

export type PillTone = "primary" | "secondary" | "danger";

export type PillSize = "regular" | "short" | "compact" | "toolbar" | "sound";

const TONE_CLASS: Record<PillTone, string> = {
  primary:
    "bg-green text-white disabled:cursor-not-allowed disabled:bg-[#cdccd1] disabled:text-muted",
  secondary: "bg-green-soft text-green-dark",
  danger: "bg-[#e64f4f] text-white",
};

const SIZE_CLASS: Record<PillSize, string> = {
  regular: "min-h-12 w-full text-base",
  short: "min-h-10 w-full text-base",
  compact: "min-h-10 px-3.5 text-sm",
  toolbar:
    "min-h-12 w-full text-base desktop:w-auto desktop:min-w-[200px] desktop:px-5",
  sound: "min-h-12 min-w-[180px] self-center px-4.5 text-base",
};

export function pillClass(tone: PillTone, size: PillSize = "regular"): string {
  return cx(
    "inline-flex cursor-pointer items-center justify-center rounded-[999px] border-none font-semibold",
    TONE_CLASS[tone],
    SIZE_CLASS[size],
  );
}
