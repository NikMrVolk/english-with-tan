import { lessonsForCourse } from "@/lib/learn-e-lessons";
import { readLessonProgress } from "@/lib/learn-e-lessons-storage";
import type { LessonsState } from "@/lib/learn-e-lessons-types";

export function catalogProgress(state: LessonsState, courseId: string) {
  const lessons = lessonsForCourse(courseId);
  let completed = 0;
  let started = false;

  for (const lesson of lessons) {
    const progress = readLessonProgress(state, courseId, lesson.id);
    if (progress.completed) {
      completed += 1;
    }
    if (
      progress.completed ||
      progress.currentIndex > 0 ||
      progress.attempts.length > 0
    ) {
      started = true;
    }
  }

  return {
    completed,
    total: lessons.length,
    started,
  };
}

export function catalogProgressValue(completed: number, total: number) {
  if (total === 0) {
    return 0;
  }
  return Math.round((completed / total) * 100);
}
