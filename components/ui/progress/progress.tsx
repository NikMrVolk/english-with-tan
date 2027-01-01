import styles from "./progress.module.css";

export function Progress({
  value,
  look = "survey",
}: {
  value: number;
  look?: "survey" | "lesson";
}) {
  const survey = look === "survey";
  return (
    <div
      className={survey ? styles.survey : styles.lesson}
      data-look={survey ? "surveyProgress" : "lessonProgress"}
      aria-hidden="true"
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
