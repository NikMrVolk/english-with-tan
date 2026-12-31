"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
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

  return (
    <div className="lesson-card">
      {task.kind === "type" || activeKind === "type" ? (
        <label className="search-field">
          Перевод на русский
          <input
            className="lesson-input"
            data-testid="lesson-type-input"
            value={typed}
            disabled={locked}
            onChange={(event) => setTyped(event.target.value)}
            placeholder="Напиши перевод"
          />
        </label>
      ) : null}

      {activeKind === "choice" ? (
        <div className="lesson-choices">
          {task.choicesRu.map((item, index) => (
            <button
              key={item}
              type="button"
              className={
                choice === item ? "choice-chip is-selected" : "choice-chip"
              }
              data-testid={`lesson-choice-${index}`}
              disabled={locked}
              onClick={() => setChoice(item)}
            >
              {item}
            </button>
          ))}
        </div>
      ) : null}

      {activeKind === "assemble" ? (
        <>
          <p className="lesson-hint">Собери английское слово</p>
          <div className="lesson-built" data-testid="lesson-built">
            {built.map((letter, index) => (
              <button
                key={`${letter}-${index}`}
                type="button"
                className="lesson-built-letter"
                data-testid={`lesson-built-${index}`}
                disabled={locked}
                onClick={() =>
                  setPicked((current) =>
                    current.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
              >
                {letter}
              </button>
            ))}
          </div>
          <div className="lesson-letters">
            {letters.map((letter, index) => {
              const taken = picked.includes(index);
              return (
                <button
                  key={`${letter}-${index}`}
                  type="button"
                  className="lesson-letter"
                  data-testid={`lesson-letter-${index}`}
                  disabled={locked || taken}
                  onClick={() => setPicked((current) => [...current, index])}
                >
                  {letter}
                </button>
              );
            })}
          </div>
          <p className="lesson-status" data-testid="lesson-assemble-count">
            Собрано букв: {used}
          </p>
        </>
      ) : null}

      {task.kind === "voice" && activeKind === "voice" ? (
        <>
          <button
            type="button"
            className="btn-secondary"
            data-testid="lesson-voice-start"
            disabled={locked}
            onClick={startVoice}
          >
            Сказать по-английски
          </button>
          {voiceText ? (
            <p className="lesson-status" data-testid="lesson-voice-text">
              Услышано: {voiceText}
            </p>
          ) : (
            <p className="lesson-hint">Нажми кнопку и произнеси фразу.</p>
          )}
        </>
      ) : null}

      {micError ? (
        <p className="lesson-mic-error" data-testid="lesson-mic-error">
          {micError}
        </p>
      ) : null}

      {task.kind === "voice" ? (
        <div className="lesson-fallback">
          <button
            type="button"
            className="btn-secondary"
            data-testid="lesson-fallback-type"
            disabled={locked}
            onClick={() => setFallbackKind("type")}
          >
            Ответить печатью
          </button>
          <button
            type="button"
            className="btn-secondary"
            data-testid="lesson-fallback-choice"
            disabled={locked}
            onClick={() => setFallbackKind("choice")}
          >
            Выбрать вариант
          </button>
          <button
            type="button"
            className="btn-secondary"
            data-testid="lesson-fallback-assemble"
            disabled={locked}
            onClick={() => setFallbackKind("assemble")}
          >
            Собрать слово
          </button>
        </div>
      ) : null}

      <button
        type="button"
        className="btn-primary"
        data-testid="lesson-submit"
        disabled={locked}
        onClick={submitCurrent}
      >
        Проверить
      </button>
    </div>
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
  const width = `${Math.min(100, ((progress.completed ? total : progress.currentIndex) / total) * 100)}%`;

  if (!ready) {
    return (
      <div className="learn-loading" data-testid="learn-loading">
        Загружаем Learn E.
      </div>
    );
  }

  if (progress.completed) {
    return (
      <div className="lesson-complete" data-testid="lesson-complete">
        <h1 className="page-title">Урок завершён</h1>
        <div className="lesson-complete-card">
          <p className="page-lead">{lesson.title}</p>
          <div className="lesson-counts">
            <div className="lesson-count">
              Верно
              <strong data-testid="lesson-correct-count">
                {progress.correctCount}
              </strong>
            </div>
            <div className="lesson-count">
              Неверно
              <strong data-testid="lesson-wrong-count">
                {progress.wrongCount}
              </strong>
            </div>
          </div>
          <Link
            href={`/courses/${lesson.courseId}`}
            className="btn-primary"
            data-testid="lesson-back-course"
          >
            К курсу
          </Link>
          <Link
            href="/courses"
            className="btn-secondary"
            data-testid="lesson-back-catalog"
          >
            В каталог
          </Link>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="lesson-complete" data-testid="lesson-complete">
        <h1 className="page-title">Урок завершён</h1>
        <Link href="/courses" className="btn-primary" data-testid="lesson-back-catalog">
          В каталог
        </Link>
      </div>
    );
  }

  return (
    <div className="lesson-screen" data-testid="lesson-screen">
      <div className="lesson-top">
        <Link
          href={`/courses/${lesson.courseId}`}
          className="text-link"
          data-testid="lesson-back"
        >
          К курсу
        </Link>
        <p className="lesson-kicker">
          Задание {progress.currentIndex + 1} из {total}
        </p>
      </div>
      <div className="lesson-progress" aria-hidden="true">
        <span style={{ width }} />
      </div>
      <LearnELessonArt art={lesson.art} title={lesson.title} />
      <div className="lesson-card">
        <p className="lesson-kicker">{lesson.title}</p>
        <p className="lesson-prompt" data-testid="lesson-prompt">
          {task.promptEn}
        </p>
        <p className="lesson-hint">Перевод: ответь по заданию ниже.</p>
        <button
          type="button"
          className="lesson-audio"
          data-testid="lesson-play-audio"
          onClick={() => {
            const played = speakEnglish(task.speakEn);
            setAudioError(played ? "" : "Звук в этом браузере недоступен.");
          }}
        >
          Прослушать
        </button>
        {audioError ? (
          <p className="lesson-status" data-testid="lesson-audio-error">
            {audioError}
          </p>
        ) : null}
      </div>

      {showingFeedback ? (
        <div
          className={
            progress.lastCorrect
              ? "lesson-feedback is-correct"
              : "lesson-feedback is-wrong"
          }
          data-testid="lesson-feedback"
        >
          <p data-testid="lesson-feedback-status">
            {progress.lastCorrect ? "Верно" : "Неверно"}
          </p>
          <p data-testid="lesson-correct-text">
            Правильный текст: {progress.lastExpected}
          </p>
          <button
            type="button"
            className="btn-primary"
            data-testid="lesson-next"
            onClick={() => {
              const nextIndex = progress.currentIndex + 1;
              const finished = nextIndex >= lesson.tasks.length;
              writeLessonProgress({
                ...progress,
                currentIndex: finished ? progress.currentIndex : nextIndex,
                completed: finished,
                lastCorrect: null,
                lastExpected: "",
              });
            }}
          >
            {progress.currentIndex + 1 >= lesson.tasks.length
              ? "Завершить урок"
              : "Дальше"}
          </button>
        </div>
      ) : (
        <TaskForm
          key={task.id}
          task={task}
          locked={false}
          micError={micError}
          onMicError={setMicError}
          onSubmit={(value, kind) => {
            const correct = checkWithKind(task, kind, value);
            writeLessonProgress({
              ...progress,
              correctCount: progress.correctCount + (correct ? 1 : 0),
              wrongCount: progress.wrongCount + (correct ? 0 : 1),
              lastCorrect: correct,
              lastExpected: expectedWithKind(task, kind),
              attempts: [
                ...progress.attempts,
                { taskId: task.id, correct, given: value },
              ],
            });
          }}
        />
      )}
    </div>
  );
}
