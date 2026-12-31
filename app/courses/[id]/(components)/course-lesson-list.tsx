"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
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

  if (!ready) {
    return (
      <p className="course-meta" data-testid="course-lessons-loading">
        Загружаем уроки.
      </p>
    );
  }

  if (!first) {
    return (
      <p className="course-meta" data-testid="course-lessons-empty">
        Уроки этого курса появятся позже.
      </p>
    );
  }

  return (
    <section className="page-stack" data-testid="course-lessons">
      <Link
        href={`/courses/${courseId}/lessons/${first.id}`}
        className="btn-primary"
        data-testid="course-start-lesson"
        onClick={() => {
          const progress = readLessonProgress(state, courseId, first.id);
          if (progress.completed) {
            writeLessonProgress(emptyLessonProgress(courseId, first.id));
          }
        }}
      >
        Начать урок
      </Link>
      <div className="course-lesson-list">
        {lessons.map((lesson) => {
          const progress = readLessonProgress(state, courseId, lesson.id);
          const status = progress.completed
            ? "Пройден"
            : progress.currentIndex > 0 || progress.attempts.length > 0
              ? "Продолжить"
              : "Открыть";

          return (
            <article
              key={lesson.id}
              className="course-lesson-card"
              data-testid={`course-lesson-${lesson.id}`}
            >
              <h2>{lesson.title}</h2>
              <p className="course-meta">{lesson.summary}</p>
              <p className="course-meta">{status}</p>
              <Link
                href={`/courses/${courseId}/lessons/${lesson.id}`}
                className="btn-secondary"
                data-testid={`course-open-lesson-${lesson.id}`}
                onClick={() => {
                  if (progress.completed) {
                    writeLessonProgress(emptyLessonProgress(courseId, lesson.id));
                  }
                }}
              >
                {status === "Пройден" ? "Пройти ещё раз" : status}
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
