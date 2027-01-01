"use client";

import { useSyncExternalStore } from "react";
import { AppShell } from "@/components/app-shell";
import { Loading } from "@/components/ui/loading";
import { Stack } from "@/components/ui/stack";
import { lessonsForCourse } from "@/lib/learn-e-lessons";
import {
  getLessonsReadyServerSnapshot,
  getLessonsReadySnapshot,
  getLessonsServerSnapshot,
  getLessonsSnapshot,
  readLessonProgress,
  subscribeLessons,
  subscribeLessonsReady,
} from "@/lib/learn-e-lessons-storage";
import { useLearnEStore } from "@/lib/learn-e-store";
import { HomeContinueCard } from "../home-continue-card/home-continue-card";
import { HomeHero } from "../home-hero/home-hero";
import { HomePath } from "../home-path/home-path";
import {
  answeredTaskCount,
  completedLessonCount,
  courseProgressValue,
  lessonStarted,
  pickContinueLesson,
  pickCurrentCourse,
} from "./home-select";

export function HomeScreen() {
  const { state } = useLearnEStore();
  const ready = useSyncExternalStore(
    subscribeLessonsReady,
    getLessonsReadySnapshot,
    getLessonsReadyServerSnapshot,
  );
  const lessonsState = useSyncExternalStore(
    subscribeLessons,
    getLessonsSnapshot,
    getLessonsServerSnapshot,
  );

  if (!ready) {
    return (
      <AppShell>
        <Loading />
      </AppShell>
    );
  }

  const course = pickCurrentCourse(lessonsState, state.survey);
  const lessons = lessonsForCourse(course.id);
  const continueLesson = pickContinueLesson(lessonsState, course.id);
  const continueProgress = readLessonProgress(
    lessonsState,
    course.id,
    continueLesson.id,
  );
  const completedCount = completedLessonCount(lessonsState, course.id);
  const continueStarted = lessonStarted(
    lessonsState,
    course.id,
    continueLesson.id,
  );
  const answeredTasks = answeredTaskCount(
    lessonsState,
    course.id,
    continueLesson.id,
  );
  const lessonFraction =
    continueProgress.completed || continueLesson.tasks.length === 0
      ? 0
      : answeredTasks / continueLesson.tasks.length;
  const progressValue = courseProgressValue(
    completedCount,
    lessons.length,
    lessonFraction,
  );

  return (
    <AppShell>
      <Stack look="home" testId="home-screen">
        <HomeHero goal={state.survey.goal} minutes={state.survey.minutes} />
        <HomeContinueCard
          course={course}
          lesson={continueLesson}
          completedCount={completedCount}
          lessonCount={lessons.length}
          continueStarted={continueStarted}
          continueCompleted={continueProgress.completed}
          answeredTasks={answeredTasks}
          progressValue={progressValue}
        />
        <HomePath course={course} lessonsState={lessonsState} />
      </Stack>
    </AppShell>
  );
}
