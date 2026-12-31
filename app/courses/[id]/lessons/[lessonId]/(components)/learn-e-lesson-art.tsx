import type { LessonArtId } from "@/lib/learn-e-lessons-types";

const FILLS: Record<LessonArtId, string> = {
  counter: "#d9f8e4",
  menu: "#fff1d9",
  pay: "#e7f1ff",
  receipt: "#f3e8ff",
  street: "#e8f6ff",
  bus: "#ffe8d9",
  ticket: "#e7f8ee",
};

export function LearnELessonArt({
  art,
  title,
}: {
  art: LessonArtId;
  title: string;
}) {
  return (
    <svg
      className="lesson-art"
      viewBox="0 0 320 180"
      role="img"
      aria-label={title}
      data-testid="lesson-image"
    >
      <rect width="320" height="180" rx="24" fill={FILLS[art]} />
      <rect x="28" y="108" width="264" height="18" rx="9" fill="#ffffff" />
      {art === "counter" || art === "menu" || art === "pay" || art === "receipt" ? (
        <>
          <rect x="46" y="42" width="92" height="58" rx="12" fill="#1f9d4d" />
          <rect x="156" y="50" width="118" height="14" rx="7" fill="#3ecf6a" />
          <rect x="156" y="74" width="86" height="12" rx="6" fill="#8fd9a8" />
        </>
      ) : null}
      {art === "street" ? (
        <>
          <path d="M40 120 L120 48 L200 120" fill="#1f9d4d" />
          <rect x="214" y="62" width="18" height="58" rx="6" fill="#3ecf6a" />
          <circle cx="223" cy="50" r="12" fill="#8fd9a8" />
        </>
      ) : null}
      {art === "bus" ? (
        <>
          <rect x="48" y="52" width="180" height="62" rx="16" fill="#1f9d4d" />
          <rect x="64" y="66" width="36" height="22" rx="6" fill="#ffffff" />
          <rect x="110" y="66" width="36" height="22" rx="6" fill="#ffffff" />
          <circle cx="86" cy="122" r="12" fill="#173024" />
          <circle cx="190" cy="122" r="12" fill="#173024" />
        </>
      ) : null}
      {art === "ticket" ? (
        <>
          <rect x="70" y="46" width="180" height="70" rx="14" fill="#1f9d4d" />
          <circle cx="70" cy="81" r="12" fill={FILLS[art]} />
          <circle cx="250" cy="81" r="12" fill={FILLS[art]} />
          <rect x="108" y="70" width="104" height="10" rx="5" fill="#ffffff" />
        </>
      ) : null}
    </svg>
  );
}
