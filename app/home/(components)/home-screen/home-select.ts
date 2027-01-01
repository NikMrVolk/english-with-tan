import { COURSES } from "@/lib/courses";
import {
  firstLessonForCourse,
  lessonsForCourse,
} from "@/lib/learn-e-lessons";
import { readLessonProgress } from "@/lib/learn-e-lessons-storage";
import type { Lesson, LessonsState } from "@/lib/learn-e-lessons-types";
import type { Course, SurveyAnswers, SurveyGoal } from "@/lib/learn-e-types";

export function lessonStarted(
  state: LessonsState,
  courseId: string,
  lessonId: string,
) {
  const progress = readLessonProgress(state, courseId, lessonId);
  return (
    progress.completed ||
    progress.currentIndex > 0 ||
    progress.attempts.length > 0
  );
}

export function courseStarted(state: LessonsState, courseId: string) {
  return lessonsForCourse(courseId).some((lesson) =>
    lessonStarted(state, courseId, lesson.id),
  );
}

export function completedLessonCount(state: LessonsState, courseId: string) {
  return lessonsForCourse(courseId).filter(
    (lesson) => readLessonProgress(state, courseId, lesson.id).completed,
  ).length;
}

export function pickCurrentCourse(
  state: LessonsState,
  survey: SurveyAnswers,
): Course {
  const started = COURSES.filter((course) => courseStarted(state, course.id));
  const unfinished = started.find(
    (course) =>
      completedLessonCount(state, course.id) < lessonsForCourse(course.id).length,
  );
  if (unfinished) {
    return unfinished;
  }
  if (started[0]) {
    return started[0];
  }

  const byTopic = COURSES.find((course) => survey.topics.includes(course.topic));
  return byTopic ?? COURSES[0];
}

export function pickContinueLesson(
  state: LessonsState,
  courseId: string,
): Lesson {
  const lessons = lessonsForCourse(courseId);
  const unfinishedStarted = lessons.find((lesson) => {
    const progress = readLessonProgress(state, courseId, lesson.id);
    return lessonStarted(state, courseId, lesson.id) && !progress.completed;
  });
  if (unfinishedStarted) {
    return unfinishedStarted;
  }

  const nextOpen = lessons.find(
    (lesson) => !readLessonProgress(state, courseId, lesson.id).completed,
  );
  return nextOpen ?? firstLessonForCourse(courseId) ?? lessons[0];
}

export function homeGoalMessageId(goal: SurveyGoal | null) {
  if (!goal) {
    return "home.goal.fallback";
  }
  return `home.goal.${goal}`;
}

export function continueLabelId(courseDone: boolean, continueStarted: boolean) {
  if (courseDone) {
    return "home.repeatLesson";
  }
  if (continueStarted) {
    return "home.continueLesson";
  }
  return "course.startLesson";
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

export function answeredTaskCount(
  state: LessonsState,
  courseId: string,
  lessonId: string,
) {
  const progress = readLessonProgress(state, courseId, lessonId);
  return new Set(progress.attempts.map((attempt) => attempt.taskId)).size;
}

export function courseProgressValue(
  completedCount: number,
  lessonCount: number,
  lessonFraction: number,
) {
  if (lessonCount === 0) {
    return 0;
  }
  return Math.round(((completedCount + lessonFraction) / lessonCount) * 100);
}
