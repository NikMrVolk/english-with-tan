import styles from "./progress.module.css";

export function Progress({
  value,
  look = "survey",
}: {
  value: number;
  look?: "survey" | "lesson" | "deck" | "catalog";
}) {
  if (look === "survey") {
    return (
      <div
        className={styles.survey}
        data-look="surveyProgress"
        aria-hidden="true"
      >
        <span style={{ width: `${value}%` }} />
      </div>
    );
  }

  if (look === "deck") {
    return (
      <div className={styles.deck} data-look="deckProgress" aria-hidden="true">
        <span style={{ width: `${value}%` }} />
      </div>
    );
  }

  if (look === "catalog") {
    return (
      <div
        className={styles.catalog}
        data-look="catalogProgress"
        aria-hidden="true"
      >
        <span style={{ width: `${value}%` }} />
      </div>
    );
  }

  return (
    <div
      className={styles.lesson}
      data-look="lessonProgress"
      aria-hidden="true"
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
