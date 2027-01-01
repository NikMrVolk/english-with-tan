"use client";

import { use, useState, useSyncExternalStore } from "react";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
import { LearnESaveBanner } from "@/components/learn-e-save-banner";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Row } from "@/components/ui/row";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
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
import { cardMistakeId } from "@/lib/learn-e-mistakes";
import {
  recordCardMistake,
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

export function DeckScreen({ params }: { params: Promise<{ id: string }> }) {
  const { id: deckId } = use(params);
  const { ready, state, saveFailed } = useLearnECards();
  const mistakes = useLearnEMistakes();
  const profile = useSyncExternalStore(
    subscribeLearnEProfile,
    getLearnEProfileSnapshot,
    getLearnEProfileServerSnapshot,
  );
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

  function quizChoiceTone(
    choice: string,
    definition: string,
  ): "correct" | "wrong" | undefined {
    if (!lastCheck) {
      return undefined;
    }
    if (checkTranslation(choice, definition)) {
      return "correct";
    }
    if (lastCheck.choice === choice) {
      return "wrong";
    }
    return undefined;
  }

  if (!ready) {
    return (
      <AppShell>
        <Stack testId="deck-screen">
          <Typography variant="note">Загружаем набор.</Typography>
        </Stack>
      </AppShell>
    );
  }

  if (!deck || !card || !progress) {
    return (
      <AppShell>
        <Stack testId="deck-missing-screen">
          <EmptyState
            title="Набор не найден"
            text="Этой колоды нет в этом браузере. Вернись к списку наборов."
            action={
              <AppLink href="/cards" variant="primary">
                К наборам
              </AppLink>
            }
          />
        </Stack>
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

  function toggleFlip() {
    setFlippedId(flipped ? null : currentCard.id);
  }

  function openQuiz() {
    setQuizCardId(currentCard.id);
  }

  function markKnown() {
    markCardKnown(currentDeck.id, currentCard.id);
    markStudyDay(minskCalendarDate());
  }

  function chooseTranslation(choice: string) {
    const correct = checkTranslation(choice, currentCard.definition);
    const checkSaved = recordCardCheck(
      currentDeck.id,
      currentCard.id,
      choice,
      correct,
    );
    const mistakeSaved = correct
      ? resolveMistake(cardMistakeId(currentDeck.id, currentCard.id))
      : recordCardMistake({
          deckId: currentDeck.id,
          cardId: currentCard.id,
          term: currentCard.term,
          expected: currentCard.definition,
          given: choice,
        });
    markStudyDay(minskCalendarDate());
    if (!checkSaved || !mistakeSaved) {
      return;
    }
  }

  return (
    <AppShell>
      <Stack testId="deck-screen">
        <AppLink href="/cards" variant="text" testId="deck-back">
          К наборам
        </AppLink>
        <Typography as="h1" variant="title">
          {deck.title}
        </Typography>
        <Typography variant="lead">{deck.description}</Typography>
        <LearnECardsSaveBanner visible={saveFailed} />
        <LearnESaveBanner
          visible={mistakes.saveFailed}
          testId="deck-mistakes-save-error"
        />
        <LearnESaveBanner
          visible={profile.saveFailed}
          testId="deck-day-save-error"
          text="Браузер не сохранил учебный день. Серия не записана."
        />
        <Typography variant="deckMeta" testId="deck-progress">
          Карточка {index + 1} из {deck.cards.length} · выучено{" "}
          {learnedCount(deck, progress)} из {deck.cards.length}
        </Typography>
        <Card look="flash" as="section">
          <Typography variant="term" testId="card-term">
            {card.term}
          </Typography>
          {flipped ? (
            <Typography variant="definition" testId="card-definition">
              {card.definition}
            </Typography>
          ) : (
            <Typography variant="flashHint">
              Нажми, чтобы увидеть перевод.
            </Typography>
          )}
          <Button variant="sound" testId="card-sound" onClick={playSound}>
            Слушать слово
          </Button>
          {soundError ? (
            <Typography variant="error" testId="card-sound-error">
              Браузер не смог произнести слово.
            </Typography>
          ) : null}
        </Card>
        <Stack look="actions">
          <Button variant="secondary" testId="card-flip" onClick={toggleFlip}>
            {flipped ? "Скрыть перевод" : "Показать перевод"}
          </Button>
          <Button variant="secondary" testId="card-know" onClick={markKnown}>
            Знаю
          </Button>
          <Button variant="primary" testId="card-check" onClick={openQuiz}>
            Проверить перевод
          </Button>
        </Stack>
        {quizOpen && (
          <Card look="panel" as="section" testId="quiz-panel">
            <Typography variant="note">
              Выбери перевод слова {card.term}.
            </Typography>
            <Stack look="quiz">
              {choices.map((choice) => (
                <Button
                  key={choice}
                  variant="quiz"
                  tone={quizChoiceTone(choice, card.definition)}
                  testId={`quiz-choice-${choice}`}
                  disabled={Boolean(lastCheck)}
                  onClick={() => chooseTranslation(choice)}
                >
                  {choice}
                </Button>
              ))}
            </Stack>
            {lastCheck && (
              <Typography variant="quiz" testId="quiz-result">
                {lastCheck.correct ? "Верно." : "Неверно."} Правильный ответ:{" "}
                {card.definition}
              </Typography>
            )}
          </Card>
        )}
        <Row look="cards">
          <Button
            variant="secondary"
            testId="card-prev"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
          >
            Назад
          </Button>
          <Button
            variant="secondary"
            testId="card-next"
            disabled={index === deck.cards.length - 1}
            onClick={() => goTo(index + 1)}
          >
            Дальше
          </Button>
        </Row>
        <AppLink
          href={`/cards/${deck.id}/result`}
          variant="primary"
          testId="deck-result-link"
        >
          Итог набора
        </AppLink>
        {canDeleteDeck(deck) ? (
          <AppLink
            href={`/cards/${deck.id}/delete`}
            variant="secondary"
            testId="deck-delete-link"
          >
            Удалить набор
          </AppLink>
        ) : (
          <Typography variant="note">
            Готовый набор нельзя удалить. Свои наборы удаляются только в этом
            браузере.
          </Typography>
        )}
      </Stack>
    </AppShell>
  );
}
