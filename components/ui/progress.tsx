export function Progress({
  value,
  look = "survey",
}: {
  value: number;
  look?: "survey" | "lesson";
}) {
  return (
    <div
      className={look === "lesson" ? "lesson-progress" : "survey-progress"}
      aria-hidden="true"
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
