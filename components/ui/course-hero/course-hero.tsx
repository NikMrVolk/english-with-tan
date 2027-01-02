import { markupTestId } from "../markup-test-id";
import { Progress } from "../progress";
import { Typography } from "../typography";

export function CourseHero({
  mark,
  kicker,
  title,
  summary,
  lessonCountLabel,
  durationLabel,
  progressValue,
  progressCount,
  progressPercent,
  testId,
  countTestId,
  percentTestId,
}: {
  mark: string;
  kicker: string;
  title: string;
  summary: string;
  lessonCountLabel: string;
  durationLabel?: string;
  progressValue: number;
  progressCount: string;
  progressPercent: string;
  testId?: string;
  countTestId?: string;
  percentTestId?: string;
}) {
  return (
    <section className="flex flex-col gap-2" {...markupTestId(testId)}>
      <span
        className="grid size-25 place-items-center rounded-20 bg-[#d7ecff] text-40 font-bold text-[#1d6fa8]"
        aria-hidden="true"
      >
        {mark}
      </span>
      <Typography variant="meta">{kicker}</Typography>
      <Typography as="h2" variant="title">
        {title}
      </Typography>
      <Typography>{summary}</Typography>
      <div className="flex flex-wrap gap-4 text-sm font-semibold text-green-dark">
        <span>{lessonCountLabel}</span>
        {durationLabel ? <span>{durationLabel}</span> : null}
      </div>
      <div className="mt-1 flex flex-col gap-2">
        <Progress look="lesson" value={progressValue} />
        <div className="flex justify-between text-13 text-muted">
          <span {...markupTestId(countTestId)}>{progressCount}</span>
          <span {...markupTestId(percentTestId)}>{progressPercent}</span>
        </div>
      </div>
    </section>
  );
}
