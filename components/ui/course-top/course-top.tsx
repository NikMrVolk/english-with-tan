import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";
import styles from "./course-top.module.css";

export function CourseTop({
  title,
  back,
  about,
  testId,
}: {
  title: string;
  back: ReactNode;
  about: ReactNode;
  testId?: string;
}) {
  return (
    <div className={styles.top} {...markupTestId(testId)}>
      <div className={styles.back}>{back}</div>
      <Typography as="h1" variant="sectionTitle">
        {title}
      </Typography>
      <div className={styles.about}>{about}</div>
    </div>
  );
}
