import { Illustration } from "@/components/ui/illustration";
import type { LessonArtId } from "@/lib/learn-e-lessons-types";

const FILLS: Record<LessonArtId, string> = {
  counter: "#e8f7ec",
  menu: "#fff4e0",
  pay: "#e7f1ff",
  receipt: "#f3e8ff",
  street: "#e8f6ff",
  bus: "#ffe8d9",
  ticket: "#e7f8ee",
};

export function LearnELessonArt({
  art,
  title,
  look,
}: {
  art: LessonArtId;
  title: string;
  look: "lesson" | "complete";
}) {
  return (
    <Illustration label={title} look={look} testId="lesson-image">
      <rect width="320" height="180" rx="28" fill={FILLS[art]} />
      <ellipse cx="160" cy="158" rx="92" ry="10" fill="#ffffff" opacity="0.7" />
      {art === "counter" ? (
        <>
          <rect x="54" y="78" width="212" height="62" rx="16" fill="#ffffff" />
          <rect x="70" y="92" width="72" height="34" rx="10" fill="#55ba5d" />
          <circle cx="214" cy="58" r="22" fill="#27ae60" />
          <rect x="198" y="78" width="32" height="18" rx="8" fill="#8fd9a8" />
          <rect x="154" y="96" width="86" height="10" rx="5" fill="#d9f8e4" />
          <rect x="154" y="114" width="62" height="8" rx="4" fill="#c5eed2" />
        </>
      ) : null}
      {art === "menu" ? (
        <>
          <rect x="96" y="28" width="128" height="124" rx="16" fill="#ffffff" />
          <rect x="114" y="48" width="92" height="10" rx="5" fill="#f4b43e" />
          <rect x="114" y="70" width="72" height="8" rx="4" fill="#f0d7a4" />
          <rect x="114" y="88" width="84" height="8" rx="4" fill="#f0d7a4" />
          <rect x="114" y="106" width="60" height="8" rx="4" fill="#f0d7a4" />
          <circle cx="214" cy="128" r="16" fill="#55ba5d" />
        </>
      ) : null}
      {art === "pay" ? (
        <>
          <rect x="62" y="52" width="196" height="88" rx="18" fill="#ffffff" />
          <rect x="78" y="70" width="48" height="32" rx="8" fill="#55ba5d" />
          <rect x="140" y="76" width="96" height="10" rx="5" fill="#c9ddf8" />
          <rect x="140" y="96" width="70" height="8" rx="4" fill="#dce8f8" />
          <circle cx="232" cy="118" r="12" fill="#27ae60" />
        </>
      ) : null}
      {art === "receipt" ? (
        <>
          <path
            d="M108 28h104v124l-16-10-16 10-16-10-16 10-16-10-16 10-8-6V28z"
            fill="#ffffff"
          />
          <rect x="124" y="50" width="72" height="8" rx="4" fill="#c9b6ea" />
          <rect x="124" y="70" width="56" height="8" rx="4" fill="#ddd0f4" />
          <rect x="124" y="90" width="64" height="8" rx="4" fill="#ddd0f4" />
          <rect x="124" y="110" width="40" height="8" rx="4" fill="#55ba5d" />
        </>
      ) : null}
      {art === "street" ? (
        <>
          <path d="M36 132 L118 48 L200 132 Z" fill="#55ba5d" />
          <rect x="214" y="70" width="16" height="62" rx="6" fill="#27ae60" />
          <circle cx="222" cy="56" r="16" fill="#8fd9a8" />
          <rect x="48" y="132" width="224" height="12" rx="6" fill="#ffffff" />
        </>
      ) : null}
      {art === "bus" ? (
        <>
          <rect x="46" y="48" width="196" height="78" rx="20" fill="#55ba5d" />
          <rect x="64" y="64" width="44" height="28" rx="8" fill="#ffffff" />
          <rect x="118" y="64" width="44" height="28" rx="8" fill="#ffffff" />
          <rect x="172" y="64" width="50" height="28" rx="8" fill="#d9f8e4" />
          <circle cx="86" cy="132" r="14" fill="#173024" />
          <circle cx="198" cy="132" r="14" fill="#173024" />
        </>
      ) : null}
      {art === "ticket" ? (
        <>
          <rect x="58" y="46" width="204" height="88" rx="18" fill="#ffffff" />
          <circle cx="58" cy="90" r="14" fill={FILLS[art]} />
          <circle cx="262" cy="90" r="14" fill={FILLS[art]} />
          <rect x="86" y="68" width="92" height="12" rx="6" fill="#55ba5d" />
          <rect x="86" y="92" width="68" height="8" rx="4" fill="#c5eed2" />
          <rect x="196" y="70" width="42" height="42" rx="10" fill="#e8f7ec" />
        </>
      ) : null}
    </Illustration>
  );
}
