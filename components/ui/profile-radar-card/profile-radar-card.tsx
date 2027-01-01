import { markupTestId } from "../markup-test-id";
import { SkillRadar } from "../skill-radar";
import { Typography } from "../typography";
import styles from "./profile-radar-card.module.css";

type ProfileRadarAxis = {
  id: string;
  label: string;
  value: number;
};

export function ProfileRadarCard({
  title,
  axes,
  testId,
  chartTestId,
}: {
  title: string;
  axes: ProfileRadarAxis[];
  testId?: string;
  chartTestId?: string;
}) {
  return (
    <section className={styles.card} {...markupTestId(testId)}>
      <Typography as="h2" variant="sectionTitle">
        {title}
      </Typography>
      <div className={styles.radar}>
        <SkillRadar axes={axes} testId={chartTestId} />
      </div>
      <div className={styles.axes}>
        {axes.map((axis) => (
          <Typography key={axis.id} testId={`profile-axis-${axis.id}`}>
            {axis.label}: {axis.value}
          </Typography>
        ))}
      </div>
    </section>
  );
}
