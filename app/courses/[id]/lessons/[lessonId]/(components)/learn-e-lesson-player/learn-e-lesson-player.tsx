"use client";

import { useState, useSyncExternalStore } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { LearnESaveBanner } from "@/components/learn-e-save-banner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LessonHeader } from "@/components/ui/lesson-header";
import { Loading } from "@/components/ui/loading";
import { Page } from "@/components/ui/page";
import { ResultBanner } from "@/components/ui/result-banner";
import { Typography } from "@/components/ui/typography";
import {
  checkAssembledWord,
  checkChoiceAnswer,
  checkLessonAnswer,
  checkTypedTranslation,
  expectedAnswerText,
} from "@/lib/learn-e-answer";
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
import type {
  Lesson,
  LessonAnswerKind,
  LessonTask,
} from "@/lib/learn-e-lessons-types";
import { lessonMistakeId } from "@/lib/learn-e-mistakes";
import {
  recordLessonMistake,
  resolveMistake,
  useLearnEMistakes,
} from "@/lib/learn-e-mistakes-storage";
import {
  getLearnEProfileServerSnapshot,
  getLearnEProfileSnapshot,
  markStudyDay,
  minskCalendarDate,
  subscribeLearnEProfile,
} from "@/lib/learn-e-profile";
import { LearnELessonArt } from "../learn-e-lesson-art";
import { LessonBack } from "../lesson-back";
import { LessonComplete } from "../lesson-complete";
import { LessonMissing } from "../lesson-missing";
import { LessonTaskForm } from "../lesson-task-form";
import { LessonWordPreview } from "../lesson-word-preview";

function speakEnglish(text: string, rate = 1): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return false;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
  return true;
}

function checkWithKind(
  task: LessonTask,
  kind: LessonAnswerKind,
  input: string,
): boolean {
  if (kind === "type") {
    return checkTypedTranslation(input, task.acceptedRu);
  }
  if (kind === "choice") {
    return checkChoiceAnswer(input, task.acceptedRu);
  }
  if (kind === "assemble") {
    return checkAssembledWord(input, task.assembleWord);
  }
  return checkLessonAnswer(task, input);
}

function expectedWithKind(task: LessonTask, kind: LessonAnswerKind): string {
  if (kind === "assemble") {
    return task.assembleWord;
  }
  if (kind === "voice") {
    return expectedAnswerText(task);
  }
  return task.acceptedRu[0] ?? task.translationRu;
}

function quizPromptId(kind: LessonAnswerKind): string {
  if (kind === "choice") {
    return "lesson.promptChoice";
  }
  if (kind === "assemble") {
    return "lesson.promptAssemble";
  }
  if (kind === "voice") {
    return "lesson.promptVoice";
  }
  return "lesson.promptType";
}

function quizPromptText(task: LessonTask): string {
  if (task.kind === "assemble" || task.kind === "choice") {
    return task.preview.wordEn;
  }
  return task.promptEn;
}

export function LearnELessonPlayer({ lesson }: { lesson: Lesson }) {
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
  const progress = readLessonProgress(state, lesson.courseId, lesson.id);
  const mistakes = useLearnEMistakes();
  const profile = useSyncExternalStore(
    subscribeLearnEProfile,
    getLearnEProfileSnapshot,
    getLearnEProfileServerSnapshot,
  );
  const intl = useIntl();
  const [micError, setMicError] = useState("");
  const [audioError, setAudioError] = useState("");
  const [saveError, setSaveError] = useState(false);
  const [quizTaskId, setQuizTaskId] = useState("");
  const task = lesson.tasks[progress.currentIndex];
  const showingFeedback = progress.lastCorrect !== null && !progress.completed;
  const showingQuiz =
    Boolean(task) && (quizTaskId === task.id || showingFeedback);
  const total = lesson.tasks.length;
  const width = Math.min(
    100,
    ((progress.completed ? total : progress.currentIndex) / total) * 100,
  );

  if (!ready) {
    return <Loading />;
  }

  if (progress.completed) {
    return (
      <LessonComplete
        lesson={lesson}
        correctCount={progress.correctCount}
        wrongCount={progress.wrongCount}
      />
    );
  }

  if (!task) {
    return <LessonMissing />;
  }

  const currentTask = task;

  function playAudio() {
    const spoken = showingQuiz
      ? currentTask.speakEn
      : currentTask.preview.wordEn;
    const played = speakEnglish(spoken);
    setAudioError(
      played ? "" : intl.formatMessage({ id: "lesson.audioUnavailable" }),
    );
  }

  function playSlowAudio() {
    const played = speakEnglish(currentTask.preview.wordEn, 0.7);
    setAudioError(
      played ? "" : intl.formatMessage({ id: "lesson.audioUnavailable" }),
    );
  }

  function startQuiz() {
    setQuizTaskId(currentTask.id);
    setMicError("");
    setAudioError("");
  }

  function goNextTask() {
    const nextIndex = progress.currentIndex + 1;
    const finished = nextIndex >= lesson.tasks.length;
    setQuizTaskId("");
    setMicError("");
    writeLessonProgress({
      ...progress,
      currentIndex: finished ? progress.currentIndex : nextIndex,
      completed: finished,
      lastCorrect: null,
      lastExpected: "",
    });
  }

  function submitAnswer(value: string, kind: LessonAnswerKind) {
    const correct = checkWithKind(currentTask, kind, value);
    const mistakeId = lessonMistakeId(
      lesson.courseId,
      lesson.id,
      currentTask.id,
    );
    const mistakeSaved = correct
      ? resolveMistake(mistakeId)
      : recordLessonMistake({
          courseId: lesson.courseId,
          lessonId: lesson.id,
          taskId: currentTask.id,
          prompt: currentTask.promptEn,
          expected: expectedWithKind(currentTask, kind),
          given: value,
          kind: currentTask.kind,
        });
    const daySaved = markStudyDay(minskCalendarDate());

    if (!mistakeSaved || !daySaved) {
      setSaveError(true);
      return;
    }

    setSaveError(false);
    writeLessonProgress({
      ...progress,
      correctCount: progress.correctCount + (correct ? 1 : 0),
      wrongCount: progress.wrongCount + (correct ? 0 : 1),
      lastCorrect: correct,
      lastExpected: expectedWithKind(currentTask, kind),
      attempts: [
        ...progress.attempts,
        { taskId: currentTask.id, correct, given: value },
      ],
    });
  }

  function nextLabelId() {
    if (progress.currentIndex + 1 >= lesson.tasks.length) {
      return "lesson.finish";
    }
    return "common.next";
  }

  function feedbackTone(): "correct" | "wrong" {
    if (progress.lastCorrect) {
      return "correct";
    }
    return "wrong";
  }

  function feedbackStatusId() {
    if (progress.lastCorrect) {
      return "common.correct";
    }
    return "common.wrong";
  }

  const header = (
    <LessonHeader
      back={<LessonBack courseId={lesson.courseId} />}
      value={width}
      aside={
        <Typography variant="step" testId="lesson-step">
          <FormattedMessage
            id="lesson.step"
            values={{ current: progress.currentIndex + 1, total }}
          />
        </Typography>
      }
    />
  );
  const saveBanner = (
    <LearnESaveBanner
      visible={saveError || mistakes.saveFailed || profile.saveFailed}
      testId="lesson-save-error"
      atBottom
    />
  );
  const art = (
    <LearnELessonArt art={lesson.art} title={lesson.title} look="lesson" />
  );

  if (!showingQuiz) {
    return (
      <Page look="lesson" testId="lesson-screen">
        {header}
        {saveBanner}
        {art}
        <LessonWordPreview
          preview={currentTask.preview}
          audioError={audioError}
          onPlay={playAudio}
          onPlaySlow={playSlowAudio}
          onStartQuiz={startQuiz}
        />
      </Page>
    );
  }

  return (
    <Page look="lesson" testId="lesson-screen">
      {header}
      {saveBanner}
      {art}
      <Typography variant="kicker">
        <FormattedMessage id={quizPromptId(currentTask.kind)} />
      </Typography>
      <Card look="lesson">
        <Typography variant="lessonPrompt" testId="lesson-prompt">
          {quizPromptText(currentTask)}
        </Typography>
        <Typography variant="hint">
          <FormattedMessage
            id="lesson.quizMeta"
            values={{
              transcription: currentTask.preview.transcription,
              translation: currentTask.translationRu,
            }}
          />
        </Typography>
        <Button variant="audio" testId="lesson-play-audio" onClick={playAudio}>
          <FormattedMessage id="lesson.play" />
        </Button>
        {audioError ? (
          <Typography variant="status" testId="lesson-audio-error">
            {audioError}
          </Typography>
        ) : null}
      </Card>
      <LessonTaskForm
        key={currentTask.id}
        task={currentTask}
        locked={showingFeedback}
        micError={micError}
        onMicError={setMicError}
        onSubmit={submitAnswer}
      />
      {showingFeedback ? (
        <ResultBanner tone={feedbackTone()} testId="lesson-feedback">
          <Typography testId="lesson-feedback-status">
            <FormattedMessage id={feedbackStatusId()} />
          </Typography>
          <Typography testId="lesson-correct-text">
            <FormattedMessage
              id="lesson.correctText"
              values={{ text: progress.lastExpected }}
            />
          </Typography>
          <Button variant="primary" testId="lesson-next" onClick={goNextTask}>
            <FormattedMessage id={nextLabelId()} />
          </Button>
        </ResultBanner>
      ) : null}
    </Page>
  );
}
