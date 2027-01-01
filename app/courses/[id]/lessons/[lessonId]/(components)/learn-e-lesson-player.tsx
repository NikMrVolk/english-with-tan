"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { LearnESaveBanner } from "@/components/learn-e-save-banner";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loading } from "@/components/ui/loading";
import { Page } from "@/components/ui/page";
import { Progress } from "@/components/ui/progress";
import { Row } from "@/components/ui/row";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import { markupTestId } from "@/components/ui/markup-test-id";
import {
  checkAssembledWord,
  checkChoiceAnswer,
  checkLessonAnswer,
  checkTypedTranslation,
  expectedAnswerText,
} from "@/lib/learn-e-answer";
import { shuffleLetters } from "@/lib/learn-e-lessons";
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
import {
  VOICE_FAILED_TEXT,
  VOICE_NOT_ALLOWED_TEXT,
  VOICE_START_FAILED_TEXT,
  VOICE_UNAVAILABLE_TEXT,
  decideVoiceAvailability,
  decideVoiceRecognitionError,
  decideVoiceStartException,
  speechRecognitionConstructor,
} from "@/lib/learn-e-voice";
import { LearnELessonArt } from "./learn-e-lesson-art";

async function confirmMicrophoneAccess(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    return false;
  }

  try {
    const stream = await Promise.race([
      navigator.mediaDevices.getUserMedia({ audio: true }),
      new Promise<never>((_, reject) => {
        window.setTimeout(() => {
          reject(new Error("timeout"));
        }, 2500);
      }),
    ]);
    stream.getTracks().forEach((track) => {
      track.stop();
    });
    return true;
  } catch {
    return false;
  }
}

function speakEnglish(text: string): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return false;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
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

function voiceMessageId(message: string | null) {
  if (message === VOICE_UNAVAILABLE_TEXT) {
    return "voice.unavailable";
  }
  if (message === VOICE_START_FAILED_TEXT) {
    return "voice.startFailed";
  }
  if (message === VOICE_NOT_ALLOWED_TEXT) {
    return "voice.notAllowed";
  }
  return "voice.failed";
}

function TaskForm({
  task,
  locked,
  micError,
  onMicError,
  onSubmit,
}: {
  task: LessonTask;
  locked: boolean;
  micError: string;
  onMicError: (message: string) => void;
  onSubmit: (value: string, kind: LessonAnswerKind) => void;
}) {
  const intl = useIntl();
  const [typed, setTyped] = useState("");
  const [choice, setChoice] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  const [voiceText, setVoiceText] = useState("");
  const [fallbackKind, setFallbackKind] = useState<LessonAnswerKind | null>(
    null,
  );
  const letters = useMemo(
    () => shuffleLetters(task.assembleWord, task.id),
    [task.assembleWord, task.id],
  );
  const built = picked.map((index) => letters[index] ?? "");
  const used = built.length;
  const activeKind = task.kind === "voice" && fallbackKind ? fallbackKind : task.kind;

  function submitCurrent() {
    if (locked) {
      return;
    }
    if (activeKind === "type") {
      onSubmit(typed, "type");
      return;
    }
    if (activeKind === "choice") {
      onSubmit(choice, "choice");
      return;
    }
    if (activeKind === "assemble") {
      onSubmit(built.join(""), "assemble");
      return;
    }
    onSubmit(voiceText, "voice");
  }

  function refuseVoice(message: string) {
    onMicError(message);
    setFallbackKind("type");
  }

  async function startVoice() {
    const Ctor = speechRecognitionConstructor();
    const available = decideVoiceAvailability(Boolean(Ctor));
    if (!available.ok || !Ctor) {
      refuseVoice(voiceMessageId(available.message ?? VOICE_UNAVAILABLE_TEXT));
      return;
    }

    const accessConfirmed = await confirmMicrophoneAccess();
    if (!accessConfirmed) {
      refuseVoice("voice.notAllowed");
      return;
    }

    try {
      const recognition = new Ctor();
      let settled = false;
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript ?? "";
        settled = true;
        if (!transcript) {
          refuseVoice("voice.failed");
          return;
        }
        setVoiceText(transcript);
      };
      recognition.onerror = (event) => {
        settled = true;
        const failed = decideVoiceRecognitionError(event.error);
        refuseVoice(voiceMessageId(failed.message ?? VOICE_FAILED_TEXT));
      };
      recognition.onend = () => {
        if (!settled) {
          refuseVoice("voice.failed");
        }
      };
      recognition.start();
      window.setTimeout(() => {
        if (!settled) {
          refuseVoice("voice.failed");
        }
      }, 4000);
    } catch {
      const failed = decideVoiceStartException();
      refuseVoice(voiceMessageId(failed.message ?? VOICE_START_FAILED_TEXT));
    }
  }

  function dropBuiltLetter(index: number) {
    setPicked((current) =>
      current.filter((_, itemIndex) => itemIndex !== index),
    );
  }

  function pickLetter(index: number) {
    setPicked((current) => [...current, index]);
  }

  return (
    <Card look="lesson">
      {task.kind === "type" || activeKind === "type" ? (
        <Label look="search">
          <FormattedMessage id="lesson.typeLabel" />
          <Input
            look="lesson"
            testId="lesson-type-input"
            value={typed}
            disabled={locked}
            onChange={(event) => setTyped(event.target.value)}
            placeholder={intl.formatMessage({ id: "lesson.typePlaceholder" })}
          />
        </Label>
      ) : null}

      {activeKind === "choice" ? (
        <Stack look="lessonChoices">
          {task.choicesRu.map((item, index) => (
            <Button
              key={item}
              variant="chip"
              selected={choice === item}
              testId={`lesson-choice-${index}`}
              disabled={locked}
              onClick={() => setChoice(item)}
            >
              {item}
            </Button>
          ))}
        </Stack>
      ) : null}

      {activeKind === "assemble" ? (
        <>
          <Typography variant="hint">
            <FormattedMessage id="lesson.assembleHint" />
          </Typography>
          <Stack look="built" testId="lesson-built">
            {built.map((letter, index) => (
              <Button
                key={`${letter}-${index}`}
                variant="builtLetter"
                testId={`lesson-built-${index}`}
                disabled={locked}
                onClick={() => dropBuiltLetter(index)}
              >
                {letter}
              </Button>
            ))}
          </Stack>
          <Stack look="letters">
            {letters.map((letter, index) => {
              const taken = picked.includes(index);
              return (
                <Button
                  key={`${letter}-${index}`}
                  variant="letter"
                  testId={`lesson-letter-${index}`}
                  disabled={locked || taken}
                  onClick={() => pickLetter(index)}
                >
                  {letter}
                </Button>
              );
            })}
          </Stack>
          <Typography variant="status" testId="lesson-assemble-count">
            <FormattedMessage id="lesson.assembled" values={{ count: used }} />
          </Typography>
        </>
      ) : null}

      {task.kind === "voice" && activeKind === "voice" && (
        <>
          <Button
            variant="secondary"
            testId="lesson-voice-start"
            disabled={locked}
            onClick={startVoice}
          >
            <FormattedMessage id="lesson.speak" />
          </Button>
          {voiceText ? (
            <Typography variant="status" testId="lesson-voice-text">
              <FormattedMessage id="lesson.heard" values={{ text: voiceText }} />
            </Typography>
          ) : (
            <Typography variant="hint">
              <FormattedMessage id="lesson.speakHint" />
            </Typography>
          )}
        </>
      )}

      {micError ? (
        <Typography variant="mic" testId="lesson-mic-error">
          <FormattedMessage id={micError} />
        </Typography>
      ) : null}

      {task.kind === "voice" ? (
        <Stack look="fallback">
          <Button
            variant="secondary"
            testId="lesson-fallback-type"
            disabled={locked}
            onClick={() => setFallbackKind("type")}
          >
            <FormattedMessage id="lesson.fallbackType" />
          </Button>
          <Button
            variant="secondary"
            testId="lesson-fallback-choice"
            disabled={locked}
            onClick={() => setFallbackKind("choice")}
          >
            <FormattedMessage id="lesson.fallbackChoice" />
          </Button>
          <Button
            variant="secondary"
            testId="lesson-fallback-assemble"
            disabled={locked}
            onClick={() => setFallbackKind("assemble")}
          >
            <FormattedMessage id="lesson.fallbackAssemble" />
          </Button>
        </Stack>
      ) : null}

      <Button
        variant="primary"
        testId="lesson-submit"
        disabled={locked}
        onClick={submitCurrent}
      >
        <FormattedMessage id="lesson.check" />
      </Button>
    </Card>
  );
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
  const task = lesson.tasks[progress.currentIndex];
  const showingFeedback = progress.lastCorrect !== null && !progress.completed;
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
      <Page look="complete" testId="lesson-complete">
        <Typography as="h1" variant="title">
          <FormattedMessage id="lesson.completed" />
        </Typography>
        <Card look="complete">
          <Typography variant="lead">{lesson.title}</Typography>
          <Stack look="counts">
            <Card look="count">
              <FormattedMessage id="common.correct" />
              <strong {...markupTestId("lesson-correct-count")}>
                {progress.correctCount}
              </strong>
            </Card>
            <Card look="count">
              <FormattedMessage id="common.wrong" />
              <strong {...markupTestId("lesson-wrong-count")}>
                {progress.wrongCount}
              </strong>
            </Card>
          </Stack>
          <AppLink
            href={`/courses/${lesson.courseId}`}
            variant="primary"
            testId="lesson-back-course"
          >
            <FormattedMessage id="lesson.backCourse" />
          </AppLink>
          <AppLink
            href="/courses"
            variant="secondary"
            testId="lesson-back-catalog"
          >
            <FormattedMessage id="lesson.toCatalog" />
          </AppLink>
        </Card>
      </Page>
    );
  }

  if (!task) {
    return (
      <Page look="complete" testId="lesson-complete">
        <Typography as="h1" variant="title">
          <FormattedMessage id="lesson.completed" />
        </Typography>
        <AppLink href="/courses" variant="primary" testId="lesson-back-catalog">
          <FormattedMessage id="lesson.toCatalog" />
        </AppLink>
      </Page>
    );
  }

  const currentTask = task;

  function playAudio() {
    const played = speakEnglish(currentTask.speakEn);
    setAudioError(
      played ? "" : intl.formatMessage({ id: "lesson.audioUnavailable" }),
    );
  }

  function goNextTask() {
    const nextIndex = progress.currentIndex + 1;
    const finished = nextIndex >= lesson.tasks.length;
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

  return (
    <Page look="lesson" testId="lesson-screen">
      <Row look="lesson">
        <AppLink
          href={`/courses/${lesson.courseId}`}
          variant="text"
          testId="lesson-back"
        >
          <FormattedMessage id="lesson.backCourse" />
        </AppLink>
        <Typography variant="kicker">
          <FormattedMessage
            id="lesson.task"
            values={{ current: progress.currentIndex + 1, total }}
          />
        </Typography>
      </Row>
      <Progress look="lesson" value={width} />
      <LearnESaveBanner
        visible={saveError || mistakes.saveFailed || profile.saveFailed}
        testId="lesson-save-error"
      />
      <LearnELessonArt art={lesson.art} title={lesson.title} />
      <Card look="lesson">
        <Typography variant="kicker">{lesson.title}</Typography>
        <Typography variant="prompt" testId="lesson-prompt">
          {task.promptEn}
        </Typography>
        <Typography variant="hint">
          <FormattedMessage id="lesson.hint" />
        </Typography>
        <Button variant="audio" testId="lesson-play-audio" onClick={playAudio}>
          <FormattedMessage id="lesson.listen" />
        </Button>
        {audioError ? (
          <Typography variant="status" testId="lesson-audio-error">
            {audioError}
          </Typography>
        ) : null}
      </Card>

      {showingFeedback && (
        <Card
          look="feedback"
          tone={progress.lastCorrect ? "correct" : "wrong"}
          testId="lesson-feedback"
        >
          <Typography testId="lesson-feedback-status">
            <FormattedMessage
              id={progress.lastCorrect ? "common.correct" : "common.wrong"}
            />
          </Typography>
          <Typography testId="lesson-correct-text">
            <FormattedMessage
              id="lesson.correctText"
              values={{ text: progress.lastExpected }}
            />
          </Typography>
          <Button variant="primary" testId="lesson-next" onClick={goNextTask}>
            <FormattedMessage
              id={
                progress.currentIndex + 1 >= lesson.tasks.length
                  ? "lesson.finish"
                  : "common.next"
              }
            />
          </Button>
        </Card>
      )}
      {!showingFeedback && (
        <TaskForm
          key={task.id}
          task={task}
          locked={false}
          micError={micError}
          onMicError={setMicError}
          onSubmit={submitAnswer}
        />
      )}
    </Page>
  );
}
