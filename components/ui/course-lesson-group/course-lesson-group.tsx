import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";
import styles from "./course-lesson-group.module.css";

export function CourseLessonGroup({
  level,
  title,
  testId,
}: {
  level: string;
  title: string;
  testId?: string;
}) {
  return (
    <div className={styles.group} {...markupTestId(testId)}>
      <Typography variant="meta">{level}</Typography>
      <Typography as="h2">{title}</Typography>
    </div>
  );
}
