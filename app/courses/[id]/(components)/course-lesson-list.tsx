"use client";

import { useSyncExternalStore } from "react";
import { AppLink } from "@/components/ui/app-link";
import { Card } from "@/components/ui/card";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import { lessonsForCourse } from "@/lib/learn-e-lessons";
import {
  getLessonsReadyServerSnapshot,
  getLessonsReadySnapshot,
  getLessonsServerSnapshot,
  getLessonsSnapshot,
  readLessonProgress,
  subscribeLessons,
  subscribeLessonsReady,
  writeLessonProgress,
  emptyLessonProgress,
} from "@/lib/learn-e-lessons-storage";

export function CourseLessonList({ courseId }: { courseId: string }) {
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
  const first = lessons[0];

  function restartIfCompleted(lessonId: string, completed: boolean) {
    if (completed) {
      writeLessonProgress(emptyLessonProgress(courseId, lessonId));
    }
  }

  if (!ready) {
    return (
      <Typography variant="meta" testId="course-lessons-loading">
        Загружаем уроки.
      </Typography>
    );
  }

  if (!first) {
    return (
      <Typography variant="meta" testId="course-lessons-empty">
        Уроки этого курса появятся позже.
      </Typography>
    );
  }

  const firstProgress = readLessonProgress(state, courseId, first.id);

  return (
    <Stack as="section" testId="course-lessons">
      <AppLink
        href={`/courses/${courseId}/lessons/${first.id}`}
        variant="primary"
        testId="course-start-lesson"
        onClick={() => restartIfCompleted(first.id, firstProgress.completed)}
      >
        Начать урок
      </AppLink>
      <Stack look="lessons">
        {lessons.map((lesson) => {
          const progress = readLessonProgress(state, courseId, lesson.id);
          let status = "Открыть";
          if (progress.completed) {
            status = "Пройден";
          } else if (progress.currentIndex > 0 || progress.attempts.length > 0) {
            status = "Продолжить";
          }

          return (
            <Card
              key={lesson.id}
              look="lessonItem"
              as="article"
              testId={`course-lesson-${lesson.id}`}
            >
              <Typography as="h2">{lesson.title}</Typography>
              <Typography variant="meta">{lesson.summary}</Typography>
              <Typography variant="meta">{status}</Typography>
              <AppLink
                href={`/courses/${courseId}/lessons/${lesson.id}`}
                variant="secondary"
                testId={`course-open-lesson-${lesson.id}`}
                onClick={() =>
                  restartIfCompleted(lesson.id, progress.completed)
                }
              >
                {status === "Пройден" ? "Пройти ещё раз" : status}
              </AppLink>
            </Card>
          );
        })}
      </Stack>
    </Stack>
  );
}
