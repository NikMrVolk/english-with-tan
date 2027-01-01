import type { LessonProgress, LessonsState } from "@/lib/learn-e-lessons-types";
import { lessonsForCourse } from "@/lib/learn-e-lessons";
import { readLessonProgress } from "@/lib/learn-e-lessons-storage";

export function lessonStarted(progress: LessonProgress): boolean {
  return progress.currentIndex > 0 || progress.attempts.length > 0;
}

export function lessonStatusId(completed: boolean, started: boolean) {
  if (completed) {
    return "course.completed";
  }
  if (started) {
    return "course.continue";
  }
  return "course.open";
}

export function startActionId(allDone: boolean, started: boolean) {
  if (allDone) {
    return "course.repeatCourse";
  }
  if (started) {
    return "common.continue";
  }
  return "course.startLesson";
}

export function completedLessonCount(
  state: LessonsState,
  courseId: string,
): number {
  return lessonsForCourse(courseId).filter(
    (lesson) => readLessonProgress(state, courseId, lesson.id).completed,
  ).length;
}

export function courseStarted(state: LessonsState, courseId: string): boolean {
  return lessonsForCourse(courseId).some((lesson) => {
    const progress = readLessonProgress(state, courseId, lesson.id);
    return progress.completed || lessonStarted(progress);
  });
}

export function nextLessonId(
  state: LessonsState,
  courseId: string,
): string | undefined {
  const lessons = lessonsForCourse(courseId);
  const next = lessons.find((lesson) => {
    const progress = readLessonProgress(state, courseId, lesson.id);
    return !progress.completed;
  });
  if (next) {
    return next.id;
  }
  return lessons[0]?.id;
}

export function durationMessage(taskCount: number): {
  id: string;
  values?: Record<string, number>;
} {
  if (taskCount < 60) {
    return { id: "course.durationMinutes", values: { minutes: taskCount } };
  }

  const hours = Math.floor(taskCount / 60);
  const minutes = taskCount % 60;
  if (minutes === 0) {
    if (hours === 1) {
      return { id: "course.durationHour" };
    }
    return { id: "course.durationHours", values: { hours } };
  }

  return {
    id: "course.durationHoursMinutes",
    values: { hours, minutes },
  };
}
