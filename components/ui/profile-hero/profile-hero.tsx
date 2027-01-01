import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";
import styles from "./profile-hero.module.css";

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
    <section className={styles.hero} {...markupTestId(testId)}>
      <div className={styles.main}>
        <div className={styles.mark} aria-hidden="true">
          E
        </div>
        <div className={styles.copy}>
          <Typography as="h1" variant="title">
            {title}
          </Typography>
          <Typography variant="lead">{lead}</Typography>
          <Typography testId={levelTestId}>
            <span className={styles.level}>{level}</span>
          </Typography>
        </div>
      </div>
      <div className={styles.score}>
        <div className={styles.ring}>
          <Typography testId={pointsTestId}>{points}</Typography>
        </div>
        <Typography>{pointsLabel}</Typography>
      </div>
    </section>
  );
}
