"use client";

import { FormattedMessage } from "react-intl";
import { AppLink } from "@/components/ui/app-link";
import { ListRow } from "@/components/ui/list-row";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import { lessonsForCourse } from "@/lib/learn-e-lessons";
import { readLessonProgress } from "@/lib/learn-e-lessons-storage";
import type { LessonsState } from "@/lib/learn-e-lessons-types";
import type { Course } from "@/lib/learn-e-types";
import { HomeLessonRow } from "../home-lesson-row/home-lesson-row";
import { completedLessonCount, lessonStarted } from "../home-screen/home-select";

export function HomePath({
  course,
  lessonsState,
}: {
  course: Course;
  lessonsState: LessonsState;
}) {
  const lessons = lessonsForCourse(course.id);
  const completedCount = completedLessonCount(lessonsState, course.id);

  return (
    <Stack as="section" look="home" testId="home-path">
      <Typography as="h2" variant="sectionTitle">
        <FormattedMessage id="home.path" />
      </Typography>
      <AppLink href="/courses" variant="text" testId="home-path-catalog">
        <FormattedMessage id="home.allCourses" />
      </AppLink>
      <ListRow
        href={`/courses/${course.id}`}
        testId="home-current-course"
        mark={course.title.trim().slice(0, 1).toUpperCase()}
        trail={`${completedCount}/${lessons.length}`}
      >
        <Typography as="h2" variant="rowTitle">
          {course.title}
        </Typography>
        <Typography variant="meta">{course.summary}</Typography>
      </ListRow>
      <Stack look="lessons">
        {lessons.map((lesson, index) => {
          const progress = readLessonProgress(
            lessonsState,
            course.id,
            lesson.id,
          );
          return (
            <HomeLessonRow
              key={lesson.id}
              courseId={course.id}
              lesson={lesson}
              index={index}
              completed={progress.completed}
              started={lessonStarted(lessonsState, course.id, lesson.id)}
            />
          );
        })}
      </Stack>
    </Stack>
  );
}
