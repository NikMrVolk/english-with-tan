"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  AppLink,
  Button,
  Card,
  Input,
  Label,
  Loading,
  Page,
  Progress,
  Row,
  Stack,
  Typography,
} from "@/components/ui";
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
import { LearnELessonArt } from "./learn-e-lesson-art";

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function recognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") {
    return null;
  }

  const speechWindow = window as Window & {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };

  return (
    speechWindow.SpeechRecognition ??
    speechWindow.webkitSpeechRecognition ??
    null
  );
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

  function startVoice() {
    const Ctor = recognitionCtor();
    if (!Ctor) {
      onMicError(
        "Микрофон недоступен в этом браузере. Можно ответить печатью, выбором или сборкой слова.",
      );
      setFallbackKind("type");
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript ?? "";
        setVoiceText(transcript);
      };
      recognition.onerror = () => {
        onMicError(
          "Микрофон не сработал. Можно ответить печатью, выбором или сборкой слова.",
        );
        setFallbackKind("type");
      };
      recognition.onend = null;
      recognition.start();
    } catch {
      onMicError(
        "Микрофон не удалось включить. Можно ответить печатью, выбором или сборкой слова.",
      );
      setFallbackKind("type");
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
          Перевод на русский
          <Input
            look="lesson"
            testId="lesson-type-input"
            value={typed}
            disabled={locked}
            onChange={(event) => setTyped(event.target.value)}
            placeholder="Напиши перевод"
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
          <Typography variant="hint">Собери английское слово</Typography>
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
            Собрано букв: {used}
          </Typography>
        </>
      ) : null}

      {task.kind === "voice" && activeKind === "voice" ? (
        <>
          <Button
            variant="secondary"
            testId="lesson-voice-start"
            disabled={locked}
            onClick={startVoice}
          >
            Сказать по-английски
          </Button>
          {voiceText ? (
            <Typography variant="status" testId="lesson-voice-text">
              Услышано: {voiceText}
            </Typography>
          ) : (
            <Typography variant="hint">
              Нажми кнопку и произнеси фразу.
            </Typography>
          )}
        </>
      ) : null}

      {micError ? (
        <Typography variant="mic" testId="lesson-mic-error">
          {micError}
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
            Ответить печатью
          </Button>
          <Button
            variant="secondary"
            testId="lesson-fallback-choice"
            disabled={locked}
            onClick={() => setFallbackKind("choice")}
          >
            Выбрать вариант
          </Button>
          <Button
            variant="secondary"
            testId="lesson-fallback-assemble"
            disabled={locked}
            onClick={() => setFallbackKind("assemble")}
          >
            Собрать слово
          </Button>
        </Stack>
      ) : null}

      <Button
        variant="primary"
        testId="lesson-submit"
        disabled={locked}
        onClick={submitCurrent}
      >
        Проверить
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
  const [micError, setMicError] = useState("");
  const [audioError, setAudioError] = useState("");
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
          Урок завершён
        </Typography>
        <Card look="complete">
          <Typography variant="lead">{lesson.title}</Typography>
          <Stack look="counts">
            <Card look="count">
              Верно
              <strong data-testid="lesson-correct-count">
                {progress.correctCount}
              </strong>
            </Card>
            <Card look="count">
              Неверно
              <strong data-testid="lesson-wrong-count">
                {progress.wrongCount}
              </strong>
            </Card>
          </Stack>
          <AppLink
            href={`/courses/${lesson.courseId}`}
            variant="primary"
            testId="lesson-back-course"
          >
            К курсу
          </AppLink>
          <AppLink
            href="/courses"
            variant="secondary"
            testId="lesson-back-catalog"
          >
            В каталог
          </AppLink>
        </Card>
      </Page>
    );
  }

  if (!task) {
    return (
      <Page look="complete" testId="lesson-complete">
        <Typography as="h1" variant="title">
          Урок завершён
        </Typography>
        <AppLink href="/courses" variant="primary" testId="lesson-back-catalog">
          В каталог
        </AppLink>
      </Page>
    );
  }

  const currentTask = task;

  function playAudio() {
    const played = speakEnglish(currentTask.speakEn);
    setAudioError(played ? "" : "Звук в этом браузере недоступен.");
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
          К курсу
        </AppLink>
        <Typography variant="kicker">
          Задание {progress.currentIndex + 1} из {total}
        </Typography>
      </Row>
      <Progress look="lesson" value={width} />
      <LearnELessonArt art={lesson.art} title={lesson.title} />
      <Card look="lesson">
        <Typography variant="kicker">{lesson.title}</Typography>
        <Typography variant="prompt" testId="lesson-prompt">
          {task.promptEn}
        </Typography>
        <Typography variant="hint">Перевод: ответь по заданию ниже.</Typography>
        <Button variant="audio" testId="lesson-play-audio" onClick={playAudio}>
          Прослушать
        </Button>
        {audioError ? (
          <Typography variant="status" testId="lesson-audio-error">
            {audioError}
          </Typography>
        ) : null}
      </Card>

      {showingFeedback ? (
        <Card
          look="feedback"
          tone={progress.lastCorrect ? "correct" : "wrong"}
          testId="lesson-feedback"
        >
          <Typography testId="lesson-feedback-status">
            {progress.lastCorrect ? "Верно" : "Неверно"}
          </Typography>
          <Typography testId="lesson-correct-text">
            Правильный текст: {progress.lastExpected}
          </Typography>
          <Button variant="primary" testId="lesson-next" onClick={goNextTask}>
            {progress.currentIndex + 1 >= lesson.tasks.length
              ? "Завершить урок"
              : "Дальше"}
          </Button>
        </Card>
      ) : (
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
