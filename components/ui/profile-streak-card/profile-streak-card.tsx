import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";
import styles from "./profile-streak-card.module.css";

type ProfileWeekDay = {
  iso: string;
  label: string;
  done: boolean;
  today: boolean;
};

export function ProfileStreakCard({
  title,
  lead,
  streakDays,
  days,
  testId,
}: {
  title: string;
  lead: string;
  streakDays: number;
  days: ProfileWeekDay[];
  testId?: string;
}) {
  return (
    <section className={styles.card} {...markupTestId(testId)}>
      <Typography as="h2" variant="sectionTitle">
        {title}
      </Typography>
      <Typography variant="lead">{lead}</Typography>
      <div className={styles.now}>
        <span aria-hidden="true">●</span>
        <Typography>{streakDays}</Typography>
      </div>
      <div className={styles.week}>
        {days.map((day) => (
          <div
            key={day.iso}
            className={styles.day}
            data-done={day.done ? "true" : "false"}
            aria-current={day.today ? "date" : undefined}
            {...markupTestId(`profile-day-${day.iso}`)}
          >
            <span aria-hidden="true">{day.done ? "●" : "○"}</span>
            <Typography>{day.label}</Typography>
          </div>
        ))}
      </div>
    </section>
  );
}
