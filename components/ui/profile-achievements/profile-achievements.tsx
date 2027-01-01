import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";
import styles from "./profile-achievements.module.css";

type ProfileAchievementItem = {
  id: string;
  title: string;
  lead: string;
  earned: boolean;
};

export function ProfileAchievements({
  title,
  items,
  testId,
}: {
  title: string;
  items: ProfileAchievementItem[];
  testId?: string;
}) {
  return (
    <section className={styles.list} {...markupTestId(testId)}>
      <Typography as="h2" variant="sectionTitle">
        {title}
      </Typography>
      {items.map((item) => (
        <article
          key={item.id}
          className={styles.item}
          data-earned={item.earned ? "true" : "false"}
          {...markupTestId(`profile-achievement-card-${item.id}`)}
        >
          <div>
            <Typography testId={`profile-achievement-${item.id}`}>
              {item.title}
            </Typography>
            <Typography variant="lead">{item.lead}</Typography>
          </div>
          <span className={styles.mark} aria-hidden="true">
            {item.earned ? "★" : "☆"}
          </span>
        </article>
      ))}
    </section>
  );
}
