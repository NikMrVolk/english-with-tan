"use client";

import { use, useState, useSyncExternalStore } from "react";
import { FormattedMessage, useIntl } from "react-intl";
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
  const intl = useIntl();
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
          <Typography variant="note">
            <FormattedMessage id="cards.loadingDeck" />
          </Typography>
        </Stack>
      </AppShell>
    );
  }

  if (!deck || !card || !progress) {
    return (
      <AppShell>
        <Stack testId="deck-missing-screen">
          <EmptyState
            title={intl.formatMessage({ id: "cards.missingTitle" })}
            text={intl.formatMessage({ id: "cards.missingText" })}
            action={
              <AppLink href="/cards" variant="primary">
                <FormattedMessage id="cards.back" />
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
          <FormattedMessage id="cards.back" />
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
          text={intl.formatMessage({ id: "save.dayFailed" })}
        />
        <Typography variant="deckMeta" testId="deck-progress">
          <FormattedMessage
            id="cards.progress"
            values={{
              current: index + 1,
              total: deck.cards.length,
              learned: learnedCount(deck, progress),
            }}
          />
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
              <FormattedMessage id="cards.flipHint" />
            </Typography>
          )}
          <Button variant="sound" testId="card-sound" onClick={playSound}>
            <FormattedMessage id="cards.listen" />
          </Button>
          {soundError ? (
            <Typography variant="error" testId="card-sound-error">
              <FormattedMessage id="cards.soundError" />
            </Typography>
          ) : null}
        </Card>
        <Stack look="actions">
          <Button variant="secondary" testId="card-flip" onClick={toggleFlip}>
            <FormattedMessage
              id={flipped ? "cards.hideTranslation" : "cards.showTranslation"}
            />
          </Button>
          <Button variant="secondary" testId="card-know" onClick={markKnown}>
            <FormattedMessage id="cards.know" />
          </Button>
          <Button variant="primary" testId="card-check" onClick={openQuiz}>
            <FormattedMessage id="cards.checkTranslation" />
          </Button>
        </Stack>
        {quizOpen && (
          <Card look="panel" as="section" testId="quiz-panel">
            <Typography variant="note">
              <FormattedMessage
                id="cards.chooseTranslation"
                values={{ term: card.term }}
              />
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
                <FormattedMessage
                  id="cards.quizResult"
                  values={{
                    status: intl.formatMessage({
                      id: lastCheck.correct
                        ? "cards.correctDot"
                        : "cards.wrongDot",
                    }),
                    answer: card.definition,
                  }}
                />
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
            <FormattedMessage id="common.back" />
          </Button>
          <Button
            variant="secondary"
            testId="card-next"
            disabled={index === deck.cards.length - 1}
            onClick={() => goTo(index + 1)}
          >
            <FormattedMessage id="common.next" />
          </Button>
        </Row>
        <AppLink
          href={`/cards/${deck.id}/result`}
          variant="primary"
          testId="deck-result-link"
        >
          <FormattedMessage id="cards.result" />
        </AppLink>
        {canDeleteDeck(deck) ? (
          <AppLink
            href={`/cards/${deck.id}/delete`}
            variant="secondary"
            testId="deck-delete-link"
          >
            <FormattedMessage id="cards.delete" />
          </AppLink>
        ) : (
          <Typography variant="note">
            <FormattedMessage id="cards.readyLocked" />
          </Typography>
        )}
      </Stack>
    </AppShell>
  );
}
