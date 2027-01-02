"use client";

import { useState, useSyncExternalStore } from "react";
import { useIntl } from "react-intl";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { CourseHero } from "@/components/ui/course-hero";
import { CourseLayout } from "@/components/ui/course-layout";
import { CourseSheet } from "@/components/ui/course-sheet";
import { CourseStartBar } from "@/components/ui/course-start-bar";
import { CourseTop } from "@/components/ui/course-top";
import { Tabs } from "@/components/ui/tabs";
import { lessonsForCourse } from "@/lib/learn-e-lessons";
import {
  emptyLessonProgress,
  getLessonsReadyServerSnapshot,
  getLessonsReadySnapshot,
  getLessonsServerSnapshot,
  getLessonsSnapshot,
  subscribeLessons,
  subscribeLessonsReady,
  writeLessonProgress,
} from "@/lib/learn-e-lessons-storage";
import type { Course } from "@/lib/learn-e-types";
import { CourseAbout } from "../course-about/course-about";
import { CourseLessonList } from "../course-lesson-list/course-lesson-list";
import {
  completedLessonCount,
  courseStarted,
  durationMessage,
  nextLessonId,
  startActionId,
} from "./course-select";

type CourseTab = "path" | "about";

function BackIcon({ label }: { label: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      <path d="M15 5 8 12l7 7" />
    </svg>
  );
}

function AboutIcon({ label }: { label: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </svg>
  );
}

export function CourseScreen({ course }: { course: Course }) {
  const intl = useIntl();
  const [tab, setTab] = useState<CourseTab>("path");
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
  const lessons = lessonsForCourse(course.id);
  const lessonCount = lessons.length;
  const taskCount = lessons.reduce(
    (sum, lesson) => sum + lesson.tasks.length,
    0,
  );
  const completedCount = ready
    ? completedLessonCount(state, course.id)
    : 0;
  const percent =
    lessonCount === 0 ? 0 : Math.round((completedCount / lessonCount) * 100);
  const startLessonId = nextLessonId(state, course.id);
  const started = courseStarted(state, course.id);
  const allDone = lessonCount > 0 && completedCount === lessonCount;
  const startLabel = intl.formatMessage({
    id: startActionId(allDone, started),
  });
  const duration = durationMessage(taskCount);

  function selectTab(id: string) {
    if (id === "about") {
      setTab("about");
      return;
    }
    setTab("path");
  }

  function openAbout() {
    setTab("about");
  }

  function restartFinishedStart() {
    if (allDone && startLessonId) {
      writeLessonProgress(emptyLessonProgress(course.id, startLessonId));
    }
  }

  return (
    <CourseLayout testId="course-detail-screen">
      <CourseTop
        title={intl.formatMessage({ id: "course.screenTitle" })}
        testId="course-detail-top"
        back={
          <AppLink href="/courses" variant="icon" testId="course-back">
            <BackIcon label={intl.formatMessage({ id: "course.back" })} />
          </AppLink>
        }
        about={
          <Button variant="icon" testId="course-open-about" onClick={openAbout}>
            <AboutIcon label={intl.formatMessage({ id: "course.openAbout" })} />
          </Button>
        }
      />

      <CourseHero
        mark={course.title.trim().slice(0, 1).toUpperCase()}
        kicker={intl.formatMessage({ id: "course.kicker" })}
        title={course.title}
        summary={course.summary}
        lessonCountLabel={intl.formatMessage(
          { id: "course.lessonCountPlural" },
          { count: lessonCount },
        )}
        durationLabel={
          taskCount > 0
            ? intl.formatMessage(
                { id: duration.id },
                duration.values,
              )
            : undefined
        }
        progressValue={percent}
        progressCount={intl.formatMessage(
          { id: "course.progressCount" },
          { completed: completedCount, total: lessonCount },
        )}
        progressPercent={intl.formatMessage(
          { id: "course.progressPercent" },
          { percent },
        )}
        testId="course-detail-hero"
        countTestId="course-progress-count"
        percentTestId="course-progress-percent"
      />

      <CourseSheet testId="course-detail-sheet">
        <Tabs
          items={[
            {
              id: "path",
              label: intl.formatMessage({ id: "course.tab.path" }),
            },
            {
              id: "about",
              label: intl.formatMessage({ id: "course.tab.about" }),
            },
          ]}
          active={tab}
          testId="course-tabs"
          onSelect={selectTab}
        />

        {tab === "path" ? (
          <CourseLessonList
            courseId={course.id}
            courseLevel={course.level}
            nextLessonId={startLessonId}
          />
        ) : (
          <CourseAbout
            summary={course.summary}
            level={course.level}
            lessonCount={lessonCount}
          />
        )}
      </CourseSheet>

      {startLessonId ? (
        <CourseStartBar testId="course-start-bar">
          <AppLink
            href={`/courses/${course.id}/lessons/${startLessonId}`}
            variant="primary"
            raised
            testId="course-start-lesson"
            onClick={restartFinishedStart}
          >
            {startLabel}
          </AppLink>
        </CourseStartBar>
      ) : null}
    </CourseLayout>
  );
}
