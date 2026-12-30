"use client";

import { FormEvent, useMemo, useState } from "react";
import { ScreenShell } from "@/components/screen-shell";
import { checkAnswer, formatCorrectAnswer } from "@/lib/check-answer";
import { useQuota } from "@/lib/quota";
import { SESSION_DEMO_WORDS } from "@/lib/session-demo-words";
import {
  applySessionAnswer,
  createSessionQueue,
  currentWordId,
  isSessionComplete,
} from "@/lib/session-queue";

type Feedback = {
  correct: boolean;
  expected: string;
};

export default function SessionPage() {
  const { completed, closeQuota } = useQuota();
  const wordsById = useMemo(
    () => new Map(SESSION_DEMO_WORDS.map((word) => [word.id, word])),
    [],
  );
  const [session, setSession] = useState(() =>
    createSessionQueue(SESSION_DEMO_WORDS.map((word) => word.id)),
  );
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const wordId = currentWordId(session);
  const word = wordId ? wordsById.get(wordId) : undefined;
  const sessionDone = isSessionComplete(session);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!word || feedback) {
      return;
    }

    const correct = checkAnswer(answer, word.translations);
    setFeedback({
      correct,
      expected: formatCorrectAnswer(word.translations),
    });
  }

  function handleNext() {
    if (!feedback) {
      return;
    }

    const next = applySessionAnswer(session, feedback.correct);
    setSession(next);
    setAnswer("");
    setFeedback(null);

    if (isSessionComplete(next)) {
      closeQuota();
    }
  }

  return (
    <ScreenShell title="Сессия">
      <p className="text-sm text-zinc-500">
        Волна 1: отдельный набор слов для проверки сессии.
      </p>

      {sessionDone || !word ? (
        <p data-testid="session-complete" className="text-sm">
          Сессия закрыта. Все карточки этой сессии отвечены верно.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-zinc-500">
            Осталось в очереди: {session.queue.length}
          </p>
          <p
            data-testid="session-word"
            className="text-4xl font-semibold tracking-tight"
          >
            {word.english}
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
            <button
              type="submit"
              data-testid="session-check"
              disabled={Boolean(feedback)}
              className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              Проверить
            </button>
          </form>

          {feedback ? (
            <div className="flex flex-col gap-3" data-testid="session-feedback">
              <p data-testid="session-result">
                {feedback.correct ? "Верно" : "Неверно"}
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
        <p className="text-sm">Норма закрыта. Можно открыть словарь и прогресс.</p>
      ) : (
        <button
          type="button"
          onClick={closeQuota}
          className="w-fit rounded-md border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-700"
        >
          Закрыть норму
        </button>
      )}
    </ScreenShell>
  );
}
