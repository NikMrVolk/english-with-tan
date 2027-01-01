import { markupTestId } from "../markup-test-id";
import { Progress } from "../progress";
import { Typography } from "../typography";
import styles from "./course-hero.module.css";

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
    <section className={styles.hero} {...markupTestId(testId)}>
      <span className={styles.icon} aria-hidden="true">
        {mark}
      </span>
      <Typography variant="meta">{kicker}</Typography>
      <Typography as="h2" variant="title">
        {title}
      </Typography>
      <Typography>{summary}</Typography>
      <div className={styles.meta}>
        <span>{lessonCountLabel}</span>
        {durationLabel ? <span>{durationLabel}</span> : null}
      </div>
      <div className={styles.progress}>
        <Progress look="lesson" value={progressValue} />
        <div className={styles.progressMeta}>
          <span {...markupTestId(countTestId)}>{progressCount}</span>
          <span {...markupTestId(percentTestId)}>{progressPercent}</span>
        </div>
      </div>
    </section>
  );
}
