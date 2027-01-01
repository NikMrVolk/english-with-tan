import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";
import styles from "./profile-metrics.module.css";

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
    <div className={styles.metrics} {...markupTestId(testId)}>
      <article className={styles.metric}>
        <Typography testId={streakTestId}>{streakDays}</Typography>
        <Typography>{streakLabel}</Typography>
      </article>
      <article className={styles.metric}>
        <Typography>{level}</Typography>
        <Typography>{levelLabel}</Typography>
      </article>
      <article className={styles.metric}>
        <Typography>{awards}</Typography>
        <Typography>{awardsLabel}</Typography>
      </article>
    </div>
  );
}
