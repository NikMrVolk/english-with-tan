import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";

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
    <div
      className="flex flex-col gap-1 rounded-2xl bg-background px-4 py-3"
      {...markupTestId(testId)}
    >
      <Typography variant="meta">{level}</Typography>
      <Typography as="h2">{title}</Typography>
    </div>
  );
}
