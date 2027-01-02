"use client";

import { FormattedMessage } from "react-intl";
import { AppLink } from "@/components/ui/app-link";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Typography } from "@/components/ui/typography";
import type { Lesson } from "@/lib/learn-e-lessons-types";
import type { Course } from "@/lib/learn-e-types";
import { continueLabelId } from "../home-screen/home-select";

export function HomeContinueCard({
  course,
  lesson,
  completedCount,
  lessonCount,
  continueStarted,
  continueCompleted,
  answeredTasks,
  progressValue,
}: {
  course: Course;
  lesson: Lesson;
  completedCount: number;
  lessonCount: number;
  continueStarted: boolean;
  continueCompleted: boolean;
  answeredTasks: number;
  progressValue: number;
}) {
  const courseDone = completedCount === lessonCount && lessonCount > 0;
  const continueHref = `/courses/${course.id}/lessons/${lesson.id}`;
  const showLessonProgress = continueStarted && !continueCompleted;

  return (
    <Card look="home" as="section" testId="home-continue">
      <Typography variant="kicker">
        <FormattedMessage id="home.nextLesson" />
      </Typography>
      <Typography as="h2" variant="cardTitle">
        {lesson.title}
      </Typography>
      <Typography variant="meta">{lesson.summary}</Typography>
      <Typography variant="meta">
        <FormattedMessage
          id="home.taskCountLevel"
          values={{ count: lesson.tasks.length, level: course.level }}
        />
      </Typography>
      <Typography variant="meta">
        <FormattedMessage id="home.currentCourse" />
      </Typography>
      <Typography as="h2" variant="cardTitle">
        {course.title}
      </Typography>
      <Typography variant="meta" testId="home-course-progress">
        <FormattedMessage
          id="home.courseProgress"
          values={{ completed: completedCount, total: lessonCount }}
        />
      </Typography>
      {showLessonProgress ? (
        <Typography variant="meta" testId="home-lesson-progress">
          <FormattedMessage
            id="home.lessonProgress"
            values={{ answered: answeredTasks, total: lesson.tasks.length }}
          />
        </Typography>
      ) : null}
      <Typography variant="meta" testId="home-progress">
        <FormattedMessage
          id="home.fraction"
          values={{ completed: completedCount, total: lessonCount }}
        />
      </Typography>
      <Progress value={progressValue} look="lesson" />
      <AppLink
        href={continueHref}
        variant="primary"
        testId="home-continue-lesson"
      >
        <FormattedMessage id={continueLabelId(courseDone, continueStarted)} />
      </AppLink>
    </Card>
  );
}
