"use client";

import { FormEvent, useState } from "react";
import { ScreenShell } from "@/components/screen-shell";
import { useAppStore } from "@/lib/app-store";
import {
  checkAnswer,
  firstLetterHint,
  formatCorrectAnswer,
} from "@/lib/check-answer";

type Feedback = {
  correct: boolean;
  expected: string;
  usedHint: boolean;
};

export default function SessionPage() {
  const {
    ready,
    completed,
    state,
    currentWord,
    currentCard,
    introduceWord,
    submitAnswer,
  } = useAppStore();
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hintLetter, setHintLetter] = useState<string | null>(null);

  const queueLength = state.session?.queue.length ?? 0;
  const showingIntro = Boolean(currentCard && currentCard.state === "new");

  function resetCardUi() {
    setAnswer("");
    setFeedback(null);
    setHintLetter(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentWord || feedback || showingIntro) {
      return;
    }

    const correct = checkAnswer(answer, currentWord.translations);
    setFeedback({
      correct,
      expected: formatCorrectAnswer(currentWord.translations),
      usedHint: false,
    });
  }

  function handleHint() {
    if (!currentWord || feedback || showingIntro) {
      return;
    }

    setHintLetter(firstLetterHint(currentWord.translations));
    setFeedback({
      correct: false,
      expected: formatCorrectAnswer(currentWord.translations),
      usedHint: true,
    });
  }

  function handleNext() {
    if (!feedback) {
      return;
    }

    submitAnswer(feedback.correct, feedback.usedHint);
    resetCardUi();
  }

  function handleIntroNext() {
    introduceWord();
    resetCardUi();
  }

  if (!ready) {
    return (
      <ScreenShell title="Сессия">
        <p className="text-sm text-zinc-500">Загружаем сегодняшнюю сессию.</p>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell title="Сессия">
      {completed || !currentWord ? (
        <p data-testid="session-complete" className="text-sm">
          Сессия закрыта. Все карточки этой сессии отвечены верно.
        </p>
      ) : showingIntro ? (
        <div className="flex flex-col gap-4" data-testid="session-intro">
          <p className="text-sm text-zinc-500">
            Осталось в очереди: {queueLength}
          </p>
          <p className="text-sm text-zinc-500">Новое слово. Сначала запомни перевод.</p>
          <p
            data-testid="session-word"
            className="text-4xl font-semibold tracking-tight"
          >
            {currentWord.english}
          </p>
          <p data-testid="session-intro-translation" className="text-xl">
            {currentWord.translations.join(", ")}
          </p>
          <button
            type="button"
            data-testid="session-intro-next"
            onClick={handleIntroNext}
            className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            Дальше
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-zinc-500" data-testid="session-queue-left">
            Осталось в очереди: {queueLength}
          </p>
          <p
            data-testid="session-word"
            className="text-4xl font-semibold tracking-tight"
          >
            {currentWord.english}
          </p>

          <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-1 text-sm">
              Русский перевод
              <input
                data-testid="session-answer"
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                disabled={Boolean(feedback)}
                autoComplete="off"
                className="rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-base dark:border-zinc-700"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                data-testid="session-check"
                disabled={Boolean(feedback)}
                className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
              >
                Проверить
              </button>
              <button
                type="button"
                data-testid="session-hint"
                onClick={handleHint}
                disabled={Boolean(feedback)}
                className="w-fit rounded-md border border-zinc-300 px-4 py-2 text-sm disabled:opacity-50 dark:border-zinc-700"
              >
                Подсказка
              </button>
            </div>
          </form>

          {hintLetter ? (
            <p data-testid="session-hint-letter" className="text-sm">
              Первая буква перевода: {hintLetter}
            </p>
          ) : null}

          {feedback ? (
            <div className="flex flex-col gap-3" data-testid="session-feedback">
              <p data-testid="session-result">
                {feedback.usedHint
                  ? "Подсказка засчитана как ошибка"
                  : feedback.correct
                    ? "Верно"
                    : "Неверно"}
              </p>
              <p data-testid="session-correct-answer">
                Правильный перевод: {feedback.expected}
              </p>
              <button
                type="button"
                data-testid="session-next"
                onClick={handleNext}
                className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-zinc-100 dark:text-zinc-900"
              >
                Дальше
              </button>
            </div>
          ) : null}
        </div>
      )}

      {completed ? (
        <p className="text-sm" data-testid="quota-closed">
          Норма закрыта. Можно открыть словарь и прогресс.
        </p>
      ) : (
        <p className="text-sm text-zinc-500" data-testid="quota-open">
          Пока норма не закрыта, словарь и прогресс недоступны.
        </p>
      )}
    </ScreenShell>
  );
}
