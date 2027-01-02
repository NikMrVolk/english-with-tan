"use client";

import { useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { LearnESaveBanner } from "@/components/learn-e-save-banner";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MistakesRetryCard } from "@/components/ui/mistakes-retry-card";
import { Typography } from "@/components/ui/typography";
import {
  getLessonsSnapshot,
  readLessonProgress,
  writeLessonProgress,
} from "@/lib/learn-e-lessons-storage";
import {
  recordCardMistake,
  recordLessonMistake,
  retryCardMistake,
  retryLessonMistake,
} from "@/lib/learn-e-mistakes-storage";
import type {
  LearnEMistake,
  LessonMistake,
} from "@/lib/learn-e-mistakes-types";
import { markStudyDay, minskCalendarDate } from "@/lib/learn-e-profile";
import {
  mistakeKindMessageId,
  mistakeTitle,
} from "../mistakes-screen/mistakes-select";

function markLessonRetryCorrect(mistake: LessonMistake, given: string) {
  const progress = readLessonProgress(
    getLessonsSnapshot(),
    mistake.courseId,
    mistake.lessonId,
  );
  writeLessonProgress({
    ...progress,
    attempts: [
      ...progress.attempts,
      { taskId: mistake.taskId, correct: true, given },
    ],
  });
}

function persistVisibleMistake(mistake: LearnEMistake): boolean {
  if (mistake.source === "lesson") {
    return recordLessonMistake({
      courseId: mistake.courseId,
      lessonId: mistake.lessonId,
      taskId: mistake.taskId,
      prompt: mistake.prompt,
      expected: mistake.expected,
      given: mistake.given,
      kind: mistake.kind,
    });
  }

  return recordCardMistake({
    deckId: mistake.deckId,
    cardId: mistake.cardId,
    term: mistake.term,
    expected: mistake.expected,
    given: mistake.given,
  });
}

export function MistakesRetryPanel({
  mistake,
  relatedLabel,
  relatedHref,
}: {
  mistake: LearnEMistake;
  relatedLabel: string;
  relatedHref: string;
}) {
  const intl = useIntl();
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  function changeAnswer(value: string) {
    setAnswer(value);
  }

  function submitRetry() {
    const daySaved = markStudyDay(minskCalendarDate());
    if (!persistVisibleMistake(mistake)) {
      setSaveFailed(true);
      return;
    }

    const result =
      mistake.source === "lesson"
        ? retryLessonMistake(mistake.id, answer)
        : retryCardMistake(mistake.id, answer);

    if (!result.saved || !daySaved) {
      setSaveFailed(true);
      return;
    }

    setSaveFailed(false);

    if (result.correct) {
      if (mistake.source === "lesson") {
        markLessonRetryCorrect(mistake, answer);
      }
      setWrong(false);
      return;
    }

    setWrong(true);
  }

  const given =
    mistake.given || intl.formatMessage({ id: "mistakes.emptyAnswer" });

  return (
    <MistakesRetryCard testId={`mistake-${mistake.id}`}>
      <Typography as="h2">
        <FormattedMessage id="mistakes.currentRetry" />
      </Typography>
      <Typography variant="retryKicker">
        <FormattedMessage id={mistakeKindMessageId(mistake)} />
      </Typography>
      <Typography testId={`mistake-prompt-${mistake.id}`} variant="retryPrompt">
        {mistakeTitle(mistake)}
      </Typography>
      <Typography variant="retryNote">
        <FormattedMessage id="mistakes.given" values={{ answer: given }} />
      </Typography>
      <AppLink
        href={relatedHref}
        variant="textSmall"
        testId={`mistake-related-${mistake.id}`}
      >
        {relatedLabel}
      </AppLink>
      <Label look="retry">
        <FormattedMessage id="mistakes.retry" />
        <Input
          look="retry"
          testId={`mistake-retry-input-${mistake.id}`}
          value={answer}
          onChange={(event) => changeAnswer(event.target.value)}
          placeholder={intl.formatMessage({ id: "mistakes.retryPlaceholder" })}
        />
      </Label>
      <Button
        variant="primary"
        size="short"
        testId={`mistake-retry-submit-${mistake.id}`}
        onClick={submitRetry}
      >
        <FormattedMessage id="mistakes.checkRetry" />
      </Button>
      {wrong ? (
        <Typography
          variant="retryError"
          testId={`mistake-retry-wrong-${mistake.id}`}
        >
          <FormattedMessage
            id="mistakes.retryWrong"
            values={{ text: mistake.expected }}
          />
        </Typography>
      ) : null}
      <LearnESaveBanner
        visible={saveFailed}
        testId={`mistake-save-error-${mistake.id}`}
      />
    </MistakesRetryCard>
  );
}
