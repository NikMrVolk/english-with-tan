import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

function Metric({
  value,
  label,
  testId,
}: {
  value: ReactNode;
  label: string;
  testId?: string;
}) {
  return (
    <article className="flex min-w-0 flex-col gap-1 rounded-19 bg-card p-2.5 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)] desktop:px-4.5 desktop:py-4">
      <p
        className="text-lg font-bold tracking-tight wrap-anywhere"
        {...markupTestId(testId)}
      >
        {value}
      </p>
      <p className="text-xs text-muted">{label}</p>
    </article>
  );
}

export function ProfileMetrics({
  streakDays,
  streakLabel,
  level,
  levelLabel,
  awards,
  awardsLabel,
  testId,
  streakTestId,
}: {
  streakDays: number;
  streakLabel: string;
  level: string;
  levelLabel: string;
  awards: string;
  awardsLabel: string;
  testId?: string;
  streakTestId?: string;
}) {
  return (
    <div
      className="grid grid-cols-3 gap-2.5 desktop:gap-4"
      {...markupTestId(testId)}
    >
      <Metric value={streakDays} label={streakLabel} testId={streakTestId} />
      <Metric value={level} label={levelLabel} />
      <Metric value={awards} label={awardsLabel} />
    </div>
  );
}
