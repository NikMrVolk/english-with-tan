"use client";

import { FormattedMessage } from "react-intl";
import { ListRow } from "@/components/ui/list-row";
import { Typography } from "@/components/ui/typography";
import type { Course } from "@/lib/learn-e-types";

export function CourseCardLink({ course }: { course: Course }) {
  return (
    <ListRow
      href={`/courses/${course.id}`}
      testId={`course-${course.id}`}
      mark={course.title.trim().slice(0, 1).toUpperCase()}
    >
      <Typography as="h2">{course.title}</Typography>
      <Typography>{course.summary}</Typography>
      <Typography variant="meta">
        {course.level} ·{" "}
        <FormattedMessage
          id="course.lessonCount"
          values={{ count: course.lessons }}
        />
      </Typography>
    </ListRow>
  );
}
