"use client";

import { useSyncExternalStore } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { AppLink } from "@/components/ui/app-link";
import { CourseLessonGroup } from "@/components/ui/course-lesson-group";
import { CourseLessonRow } from "@/components/ui/course-lesson-row";
import { CourseLessonRows } from "@/components/ui/course-lesson-rows";
import { CourseLessons } from "@/components/ui/course-lessons";
import { EmptyState } from "@/components/empty-state";
import { Typography } from "@/components/ui/typography";
import { lessonsForCourse } from "@/lib/learn-e-lessons";
import {
  emptyLessonProgress,
  getLessonsReadyServerSnapshot,
  getLessonsReadySnapshot,
  getLessonsServerSnapshot,
  getLessonsSnapshot,
  readLessonProgress,
  subscribeLessons,
  subscribeLessonsReady,
  writeLessonProgress,
} from "@/lib/learn-e-lessons-storage";
import { lessonStarted, lessonStatusId } from "../course-screen/course-select";

export function CourseLessonList({
  courseId,
  courseLevel,
  nextLessonId,
}: {
  courseId: string;
  courseLevel: string;
  nextLessonId?: string;
}) {
  const intl = useIntl();
  const ready = useSyncExternalStore(
    subscribeLessonsReady,
    getLessonsReadySnapshot,
    getLessonsReadyServerSnapshot,
  );
  const state = useSyncExternalStore(
    subscribeLessons,
    getLessonsSnapshot,
    getLessonsServerSnapshot,
  );
  const lessons = lessonsForCourse(courseId);

  function restartIfCompleted(lessonId: string, completed: boolean) {
    if (completed) {
      writeLessonProgress(emptyLessonProgress(courseId, lessonId));
    }
  }

  if (!ready) {
    return (
      <Typography variant="meta" testId="course-lessons-loading">
        <FormattedMessage id="course.loadingLessons" />
      </Typography>
    );
  }

  if (lessons.length === 0) {
    return (
      <EmptyState
        title={intl.formatMessage({ id: "course.emptyTitle" })}
        text={intl.formatMessage({ id: "course.emptyText" })}
        action={
          <AppLink href="/courses" variant="secondary">
            <FormattedMessage id="course.back" />
          </AppLink>
        }
      />
    );
  }

  return (
    <CourseLessons testId="course-lessons">
      <CourseLessonGroup
        level={courseLevel}
        title={intl.formatMessage({ id: "course.lessonsHeading" })}
        testId="course-lesson-group"
      />
      <CourseLessonRows testId="course-lesson-rows">
        {lessons.map((lesson, index) => {
          const progress = readLessonProgress(state, courseId, lesson.id);
          const started = lessonStarted(progress);
          const statusId = lessonStatusId(progress.completed, started);
          const current = lesson.id === nextLessonId && !progress.completed;

          return (
            <CourseLessonRow
              key={lesson.id}
              href={`/courses/${courseId}/lessons/${lesson.id}`}
              mark={String(index + 1)}
              title={lesson.title}
              summary={lesson.summary}
              taskCount={intl.formatMessage(
                { id: "course.taskCount" },
                { count: lesson.tasks.length },
              )}
              trail={<FormattedMessage id={statusId} />}
              current={current}
              completed={progress.completed}
              testId={`course-lesson-${lesson.id}`}
              onClick={() => restartIfCompleted(lesson.id, progress.completed)}
            />
          );
        })}
      </CourseLessonRows>
    </CourseLessons>
  );
}
