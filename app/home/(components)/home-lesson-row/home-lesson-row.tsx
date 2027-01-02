"use client";

import { FormattedMessage } from "react-intl";
import { ListRow } from "@/components/ui/list-row";
import { Typography } from "@/components/ui/typography";
import type { Lesson } from "@/lib/learn-e-lessons-types";
import { lessonStatusId } from "../home-screen/home-select";

export function HomeLessonRow({
  courseId,
  lesson,
  index,
  completed,
  started,
}: {
  courseId: string;
  lesson: Lesson;
  index: number;
  completed: boolean;
  started: boolean;
}) {
  const statusId = lessonStatusId(completed, started);
  const trail = completed ? (
    "✓"
  ) : (
    <FormattedMessage id={statusId} />
  );

  return (
    <ListRow
      href={`/courses/${courseId}/lessons/${lesson.id}`}
      testId={`home-lesson-${lesson.id}`}
      mark={String(index + 1)}
      trail={trail}
    >
      <Typography as="h2" variant="rowTitle">
        {lesson.title}
      </Typography>
      <Typography variant="meta">
        <FormattedMessage
          id="home.taskCount"
          values={{ count: lesson.tasks.length }}
        />
      </Typography>
    </ListRow>
  );
}
