import type { ReactNode } from "react";

export function OnboardingCopy({
  lead,
  accent,
  text,
}: {
  lead: ReactNode;
  accent: ReactNode;
  text: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-2 text-center">
      <h1 className="text-32 leading-[1.15] font-bold tracking-tight">
        <span className="block">{lead}</span>
        <span className="block text-green-dark">{accent}</span>
      </h1>
      <p className="max-w-[320px] text-15 text-muted">{text}</p>
    </div>
  );
}
