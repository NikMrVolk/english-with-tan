import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";

export function ProfileHero({
  title,
  lead,
  level,
  points,
  pointsLabel,
  testId,
  pointsTestId,
  levelTestId,
}: {
  title: string;
  lead: string;
  level: string;
  points: number;
  pointsLabel: string;
  testId?: string;
  pointsTestId?: string;
  levelTestId?: string;
}) {
  return (
    <section
      className="flex items-center justify-between gap-4 rounded-19 bg-card px-4 py-3.5 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)] desktop:p-6"
      {...markupTestId(testId)}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="grid size-15 flex-none place-items-center rounded-full bg-green-soft text-2xl font-bold text-green-dark"
          aria-hidden="true"
        >
          E
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-2xl tracking-tighter">{title}</h1>
          <Typography variant="lead">{lead}</Typography>
          <p className="font-semibold" {...markupTestId(levelTestId)}>
            {level}
          </p>
        </div>
      </div>
      <div className="flex flex-none flex-col items-center gap-1.5">
        <div className="grid size-[79px] place-items-center rounded-full border-6 border-[#d7c8f4] text-score">
          <p
            className="text-22 font-bold tracking-tighter"
            {...markupTestId(pointsTestId)}
          >
            {points}
          </p>
        </div>
        <p className="text-xs font-semibold text-score">{pointsLabel}</p>
      </div>
    </section>
  );
}
