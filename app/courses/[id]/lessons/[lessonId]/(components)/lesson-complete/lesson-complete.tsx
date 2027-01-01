import { FormattedMessage } from "react-intl";
import { AppLink } from "@/components/ui/app-link";
import { Card } from "@/components/ui/card";
import { LessonHeader } from "@/components/ui/lesson-header";
import { Page } from "@/components/ui/page";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import { markupTestId } from "@/components/ui/markup-test-id";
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
    <Page look="complete" testId="lesson-complete">
      <LessonHeader
        back={<LessonBack courseId={lesson.courseId} />}
        value={100}
      />
      <LearnELessonArt art={lesson.art} title={lesson.title} />
      <Typography variant="kicker">
        <FormattedMessage id="lesson.completed" />
      </Typography>
      <Typography as="h1" variant="title">
        {lesson.title}
      </Typography>
      <Card look="complete">
        <Stack look="counts">
          <Card look="count">
            <Typography variant="hint">
              <FormattedMessage id="common.correct" />
            </Typography>
            <Typography>
              <strong {...markupTestId("lesson-correct-count")}>
                {String(correctCount)}
              </strong>
            </Typography>
          </Card>
          <Card look="count">
            <Typography variant="hint">
              <FormattedMessage id="common.wrong" />
            </Typography>
            <Typography>
              <strong {...markupTestId("lesson-wrong-count")}>
                {String(wrongCount)}
              </strong>
            </Typography>
          </Card>
        </Stack>
      </Card>
      <AppLink
        href={`/courses/${lesson.courseId}`}
        variant="primary"
        testId="lesson-back-course"
      >
        <FormattedMessage id="common.continue" />
      </AppLink>
    </Page>
  );
}
