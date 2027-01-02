import { FormattedMessage } from "react-intl";
import { AppLink } from "@/components/ui/app-link";
import { Card } from "@/components/ui/card";
import { LessonHeader } from "@/components/ui/lesson-header";
import { Page } from "@/components/ui/page";
import { ResultCount } from "@/components/ui/result-count";
import { Typography } from "@/components/ui/typography";
import type { Lesson } from "@/lib/learn-e-lessons-types";
import { LearnELessonArt } from "../learn-e-lesson-art";
import { LessonBack } from "../lesson-back";

export function LessonComplete({
  lesson,
  correctCount,
  wrongCount,
}: {
  lesson: Lesson;
  correctCount: number;
  wrongCount: number;
}) {
  return (
    <Page look="lesson" testId="lesson-complete">
      <LessonHeader
        back={<LessonBack courseId={lesson.courseId} />}
        value={100}
      />
      <LearnELessonArt
        art={lesson.art}
        title={lesson.title}
        look="complete"
      />
      <Typography variant="kicker">
        <FormattedMessage id="lesson.completed" />
      </Typography>
      <Typography as="h1" variant="title">
        {lesson.title}
      </Typography>
      <Card look="complete">
        <ResultCount
          label={<FormattedMessage id="common.correct" />}
          value={correctCount}
          testId="lesson-correct-count"
        />
        <ResultCount
          label={<FormattedMessage id="common.wrong" />}
          value={wrongCount}
          testId="lesson-wrong-count"
        />
      </Card>
      <AppLink
        href={`/courses/${lesson.courseId}`}
        variant="primary"
        atBottom
        testId="lesson-back-course"
      >
        <FormattedMessage id="common.continue" />
      </AppLink>
    </Page>
  );
}
