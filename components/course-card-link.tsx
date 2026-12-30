import Link from "next/link";
import type { Course } from "@/lib/learn-e-types";

export function CourseCardLink({ course }: { course: Course }) {
  return (
    <Link
      href={`/courses/${course.id}`}
      className="course-card"
      data-testid={`course-${course.id}`}
    >
      <h2>{course.title}</h2>
      <p>{course.summary}</p>
      <p className="course-meta">
        {course.level} · {course.lessons} уроков
      </p>
    </Link>
  );
}
