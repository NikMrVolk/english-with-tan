import type { ReactNode } from "react";

function Mascot() {
  return (
    <svg
      className="absolute -top-1 -left-[74px] size-16"
      viewBox="0 0 72 72"
      aria-hidden="true"
    >
      <circle cx="36" cy="40" r="24" fill="#ffe4cf" />
      <path
        d="M18 34c2-14 12-22 18-22s16 8 18 22c-6-6-12-8-18-8s-12 2-18 8z"
        fill="#3d8f4a"
      />
      <circle cx="28" cy="42" r="2.4" fill="#252525" />
      <circle cx="44" cy="42" r="2.4" fill="#252525" />
      <path
        d="M30 50c2 3 10 3 12 0"
        fill="none"
        stroke="#252525"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="26" y="60" width="20" height="7" rx="3" fill="#55ba5d" />
    </svg>
  );
}

export function SurveyPrompt({ children }: { children: ReactNode }) {
  return (
    <h1 className="relative mt-1 ml-[74px] rounded-2xl bg-green px-3.5 py-3 text-base leading-[1.35] font-bold tracking-snug text-white before:absolute before:top-4 before:-left-[7px] before:border-y-[7px] before:border-r-8 before:border-y-transparent before:border-r-green before:content-['']">
      <Mascot />
      {children}
    </h1>
  );
}
