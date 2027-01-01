"use client";

import { useState, useSyncExternalStore } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnESaveBanner } from "@/components/learn-e-save-banner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loading } from "@/components/ui/loading";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import {
  getLessonsReadyServerSnapshot,
  getLessonsReadySnapshot,
  getLessonsServerSnapshot,
  getLessonsSnapshot,
  readLessonProgress,
  subscribeLessons,
  subscribeLessonsReady,
  writeLessonProgress,
} from "@/lib/learn-e-lessons-storage";
import { listVisibleMistakes } from "@/lib/learn-e-mistakes";
import {
  recordCardMistake,
  recordLessonMistake,
  retryCardMistake,
  retryLessonMistake,
  useLearnEMistakes,
} from "@/lib/learn-e-mistakes-storage";
import type {
  LearnEMistake,
  LessonMistake,
} from "@/lib/learn-e-mistakes-types";
import {
  getLearnEProfileServerSnapshot,
  getLearnEProfileSnapshot,
  markStudyDay,
  minskCalendarDate,
  subscribeLearnEProfile,
} from "@/lib/learn-e-profile";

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

function MistakeRetryCard({ mistake }: { mistake: LearnEMistake }) {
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

  const title =
    mistake.source === "lesson" ? mistake.prompt : mistake.term;
  const given =
    mistake.given || intl.formatMessage({ id: "mistakes.emptyAnswer" });

  return (
    <Card look="stub" as="section" testId={`mistake-${mistake.id}`}>
      <Typography as="h2">
        <FormattedMessage
          id={mistake.source === "lesson" ? "mistakes.lesson" : "mistakes.card"}
        />
      </Typography>
      <Typography testId={`mistake-prompt-${mistake.id}`}>{title}</Typography>
      <Typography variant="note">
        <FormattedMessage id="mistakes.given" values={{ answer: given }} />
      </Typography>
      <Label look="search">
        <FormattedMessage id="mistakes.retry" />
        <Input
          testId={`mistake-retry-input-${mistake.id}`}
          value={answer}
          onChange={(event) => changeAnswer(event.target.value)}
          placeholder={intl.formatMessage({ id: "mistakes.retryPlaceholder" })}
        />
      </Label>
      <Button
        variant="primary"
        testId={`mistake-retry-submit-${mistake.id}`}
        onClick={submitRetry}
      >
        <FormattedMessage id="mistakes.checkRetry" />
      </Button>
      {wrong ? (
        <Typography variant="error" testId={`mistake-retry-wrong-${mistake.id}`}>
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
    </Card>
  );
}

export function MistakesScreen() {
  const intl = useIntl();
  const mistakes = useLearnEMistakes();
  const profile = useSyncExternalStore(
    subscribeLearnEProfile,
    getLearnEProfileSnapshot,
    getLearnEProfileServerSnapshot,
  );
  const lessonsReady = useSyncExternalStore(
    subscribeLessonsReady,
    getLessonsReadySnapshot,
    getLessonsReadyServerSnapshot,
  );
  const lessons = useSyncExternalStore(
    subscribeLessons,
    getLessonsSnapshot,
    getLessonsServerSnapshot,
  );

  if (!mistakes.ready || !lessonsReady) {
    return (
      <AppShell>
        <Loading />
      </AppShell>
    );
  }

  const visible = listVisibleMistakes(mistakes.state, lessons);

  return (
    <AppShell>
      <Stack testId="mistakes-screen">
        <Typography as="h1" variant="title">
          <FormattedMessage id="nav.mistakes" />
        </Typography>
        <LearnESaveBanner
          visible={mistakes.saveFailed}
          testId="mistakes-save-error"
        />
        <LearnESaveBanner
          visible={profile.saveFailed}
          testId="mistakes-day-save-error"
          text={intl.formatMessage({ id: "save.dayFailed" })}
        />
        {visible.length === 0 ? (
          <EmptyState
            title={intl.formatMessage({ id: "mistakes.emptyTitle" })}
            text={intl.formatMessage({ id: "mistakes.emptyText" })}
          />
        ) : (
          <Stack look="section" testId="mistakes-list">
            {visible.map((mistake) => (
              <MistakeRetryCard key={mistake.id} mistake={mistake} />
            ))}
          </Stack>
        )}
      </Stack>
    </AppShell>
  );
}
