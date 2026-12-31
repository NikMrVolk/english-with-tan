import { AppLink, Typography } from "@/components/ui";
import type { Course } from "@/lib/learn-e-types";

export function CourseCardLink({ course }: { course: Course }) {
  return (
    <AppLink
      href={`/courses/${course.id}`}
      variant="course"
      testId={`course-${course.id}`}
    >
      <Typography as="h2">{course.title}</Typography>
      <Typography>{course.summary}</Typography>
      <Typography variant="meta">
        {course.level} · {course.lessons} уроков
      </Typography>
    </AppLink>
  );
}
