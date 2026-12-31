"use client";

import { use, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
import {
  canDeleteDeck,
  checkTranslation,
  clampCardIndex,
  deckProgress,
  findDeck,
  learnedCount,
  listDecks,
  quizChoices,
  speakEnglishTerm,
} from "@/lib/learn-e-cards";
import {
  markCardKnown,
  recordCardCheck,
  setDeckIndex,
  useLearnECards,
} from "@/lib/learn-e-cards-storage";

export function DeckScreen({ params }: { params: Promise<{ id: string }> }) {
  const { id: deckId } = use(params);
  const { ready, state, saveFailed } = useLearnECards();
  const deck = findDeck(state, deckId);
  const progress = deck ? deckProgress(state, deck.id) : null;
  const index = deck && progress ? clampCardIndex(deck, progress.index) : 0;
  const card = deck?.cards[index];
  const [flippedId, setFlippedId] = useState<string | null>(null);
  const [quizCardId, setQuizCardId] = useState<string | null>(null);
  const [soundError, setSoundError] = useState(false);
  const flipped = Boolean(card && flippedId === card.id);
  const quizOpen = Boolean(card && quizCardId === card.id);
  const choices =
    deck && card ? quizChoices(deck, card, listDecks(state)) : [];
  const lastCheck =
    progress?.lastCheck && card && progress.lastCheck.cardId === card.id
      ? progress.lastCheck
      : null;

  if (!ready) {
    return (
      <AppShell>
        <div className="page-stack" data-testid="deck-screen">
          <p className="cards-note">Загружаем набор.</p>
        </div>
      </AppShell>
    );
  }

  if (!deck || !card || !progress) {
    return (
      <AppShell>
        <div className="page-stack" data-testid="deck-missing-screen">
          <EmptyState
            title="Набор не найден"
            text="Этой колоды нет в этом браузере. Вернись к списку наборов."
            action={
              <Link href="/cards" className="btn-primary">
                К наборам
              </Link>
            }
          />
        </div>
      </AppShell>
    );
  }

  const currentDeck = deck;
  const currentCard = card;

  function goTo(nextIndex: number) {
    setFlippedId(null);
    setQuizCardId(null);
    setSoundError(false);
    setDeckIndex(currentDeck.id, nextIndex);
  }

  function playSound() {
    setSoundError(!speakEnglishTerm(currentCard.term));
  }

  return (
    <AppShell>
      <div className="page-stack" data-testid="deck-screen">
        <Link href="/cards" className="text-link" data-testid="deck-back">
          К наборам
        </Link>
        <h1 className="page-title">{deck.title}</h1>
        <p className="page-lead">{deck.description}</p>
        <LearnECardsSaveBanner visible={saveFailed} />
        <p className="deck-meta" data-testid="deck-progress">
          Карточка {index + 1} из {deck.cards.length} · выучено{" "}
          {learnedCount(deck, progress)} из {deck.cards.length}
        </p>
        <section className="flash-card">
          <p className="flash-term" data-testid="card-term">
            {card.term}
          </p>
          {flipped ? (
            <p className="flash-definition" data-testid="card-definition">
              {card.definition}
            </p>
          ) : (
            <p className="flash-hint">Нажми, чтобы увидеть перевод.</p>
          )}
          <button
            type="button"
            className="btn-secondary sound-button"
            data-testid="card-sound"
            onClick={playSound}
          >
            Слушать слово
          </button>
          {soundError ? (
            <p className="cards-error" data-testid="card-sound-error">
              Браузер не смог произнести слово.
            </p>
          ) : null}
        </section>
        <div className="cards-actions">
          <button
            type="button"
            className="btn-secondary"
            data-testid="card-flip"
            onClick={() => setFlippedId(flipped ? null : card.id)}
          >
            {flipped ? "Скрыть перевод" : "Показать перевод"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            data-testid="card-know"
            onClick={() => markCardKnown(deck.id, card.id)}
          >
            Знаю
          </button>
          <button
            type="button"
            className="btn-primary"
            data-testid="card-check"
            onClick={() => setQuizCardId(card.id)}
          >
            Проверить перевод
          </button>
        </div>
        {quizOpen ? (
          <section className="cards-panel" data-testid="quiz-panel">
            <p className="cards-note">Выбери перевод слова {card.term}.</p>
            <div className="quiz-list">
              {choices.map((choice) => {
                const selected = lastCheck?.choice === choice;
                const correct = checkTranslation(choice, card.definition);
                const className = [
                  "quiz-choice",
                  lastCheck && correct ? "is-correct" : "",
                  lastCheck && selected && !correct ? "is-wrong" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <button
                    key={choice}
                    type="button"
                    className={className}
                    data-testid={`quiz-choice-${choice}`}
                    disabled={Boolean(lastCheck)}
                    onClick={() =>
                      recordCardCheck(
                        deck.id,
                        card.id,
                        choice,
                        checkTranslation(choice, card.definition),
                      )
                    }
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
            {lastCheck ? (
              <p className="quiz-result" data-testid="quiz-result">
                {lastCheck.correct ? "Верно." : "Неверно."} Правильный ответ:{" "}
                {card.definition}
              </p>
            ) : null}
          </section>
        ) : null}
        <div className="cards-row">
          <button
            type="button"
            className="btn-secondary"
            data-testid="card-prev"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
          >
            Назад
          </button>
          <button
            type="button"
            className="btn-secondary"
            data-testid="card-next"
            disabled={index === deck.cards.length - 1}
            onClick={() => goTo(index + 1)}
          >
            Дальше
          </button>
        </div>
        <Link
          href={`/cards/${deck.id}/result`}
          className="btn-primary"
          data-testid="deck-result-link"
        >
          Итог набора
        </Link>
        {canDeleteDeck(deck) ? (
          <Link
            href={`/cards/${deck.id}/delete`}
            className="btn-secondary"
            data-testid="deck-delete-link"
          >
            Удалить набор
          </Link>
        ) : (
          <p className="cards-note">
            Готовый набор нельзя удалить. Свои наборы удаляются только в этом
            браузере.
          </p>
        )}
      </div>
    </AppShell>
  );
}
