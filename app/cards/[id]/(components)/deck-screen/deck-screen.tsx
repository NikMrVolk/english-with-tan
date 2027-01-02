"use client";

import { use, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { FormattedMessage, useIntl } from "react-intl";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
import { LearnESaveBanner } from "@/components/learn-e-save-banner";
import { AppLink } from "@/components/ui/app-link";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { DeckStudyActions } from "@/components/ui/deck-study-actions";
import { DeckStudyCard } from "@/components/ui/deck-study-card";
import { DeckStudyLayout } from "@/components/ui/deck-study-layout";
import { DeckStudyLinks } from "@/components/ui/deck-study-links";
import { DeckStudyQuiz } from "@/components/ui/deck-study-quiz";
import { DeckStudyTool } from "@/components/ui/deck-study-tool";
import { DeckStudyTools } from "@/components/ui/deck-study-tools";
import { DeckStudyTop } from "@/components/ui/deck-study-top";
import { ResultBanner } from "@/components/ui/result-banner";
import { Typography } from "@/components/ui/typography";
import { cardTranscription } from "@/lib/learn-e-card-transcription";
import {
  canDeleteDeck,
  checkTranslation,
  clampCardIndex,
  deckProgress,
  findDeck,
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

function quizChoiceTone(
  lastCheck: { choice: string } | null,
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

function flipMessageId(flipped: boolean) {
  if (flipped) {
    return "cards.hideTranslation";
  }
  return "cards.showTranslation";
}

function quizStatusId(correct: boolean) {
  if (correct) {
    return "cards.correctDot";
  }
  return "cards.wrongDot";
}

function quizBannerTone(correct: boolean): "correct" | "wrong" {
  if (correct) {
    return "correct";
  }
  return "wrong";
}

export function DeckScreen({ params }: { params: Promise<{ id: string }> }) {
  const intl = useIntl();
  const router = useRouter();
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

  if (!ready) {
    return (
      <AppShell>
        <DeckStudyLayout testId="deck-screen">
          <Typography variant="note">
            <FormattedMessage id="cards.loadingDeck" />
          </Typography>
        </DeckStudyLayout>
      </AppShell>
    );
  }

  if (!deck || !card || !progress) {
    return (
      <AppShell>
        <DeckStudyLayout testId="deck-missing-screen">
          <EmptyState
            title={intl.formatMessage({ id: "cards.missingTitle" })}
            text={intl.formatMessage({ id: "cards.missingText" })}
            action={
              <AppLink href="/cards" variant="primary">
                <FormattedMessage id="cards.back" />
              </AppLink>
            }
          />
        </DeckStudyLayout>
      </AppShell>
    );
  }

  const currentDeck = deck;
  const currentCard = card;
  const lastCard = index === currentDeck.cards.length - 1;
  const headerValue = Math.round(
    ((index + 1) / currentDeck.cards.length) * 100,
  );
  const transcription = cardTranscription(card.term);
  const step = intl.formatMessage(
    { id: "cards.step" },
    { current: index + 1, total: deck.cards.length },
  );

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

  function closeQuiz() {
    setQuizCardId(null);
  }

  function markKnown() {
    markCardKnown(currentDeck.id, currentCard.id);
    markStudyDay(minskCalendarDate());
  }

  function continueAfterCheck() {
    if (lastCard) {
      router.push(`/cards/${currentDeck.id}/result`);
      return;
    }
    goTo(index + 1);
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

  function quizFooter() {
    if (!lastCheck) {
      return (
        <Button variant="secondary" testId="quiz-back" onClick={closeQuiz}>
          <FormattedMessage id="cards.backToCard" />
        </Button>
      );
    }
    if (lastCard) {
      return (
        <AppLink
          href={`/cards/${currentDeck.id}/result`}
          variant="primary"
          testId="deck-result-link"
        >
          <FormattedMessage id="cards.result" />
        </AppLink>
      );
    }
    return (
      <Button variant="primary" testId="card-next" onClick={continueAfterCheck}>
        <FormattedMessage id="cards.nextCard" />
      </Button>
    );
  }

  function deleteLink() {
    if (!canDeleteDeck(currentDeck)) {
      return (
        <Typography variant="note" align="center">
          <FormattedMessage id="cards.readyLocked" />
        </Typography>
      );
    }
    return (
      <AppLink
        href={`/cards/${currentDeck.id}/delete`}
        variant="secondary"
        testId="deck-delete-link"
      >
        <FormattedMessage id="cards.delete" />
      </AppLink>
    );
  }

  const back = (
    <BackLink href="/cards" look="square" testId="deck-back">
      <FormattedMessage id="cards.back" />
    </BackLink>
  );

  const banners = (
    <>
      <LearnECardsSaveBanner visible={saveFailed} />
      <LearnESaveBanner
        visible={mistakes.saveFailed}
        testId="deck-mistakes-save-error"
        look="bannerDanger"
      />
      <LearnESaveBanner
        visible={profile.saveFailed}
        testId="deck-day-save-error"
        text={intl.formatMessage({ id: "save.dayFailed" })}
        look="bannerDanger"
      />
    </>
  );

  if (quizOpen) {
    return (
      <AppShell>
        <DeckStudyLayout testId="deck-screen">
          <DeckStudyTop
            testId="deck-header"
            value={headerValue}
            step={step}
            back={back}
          />
          {banners}
          <DeckStudyCard look="quiz">
            <Typography variant="flashHint">
              <FormattedMessage id="cards.chooseWord" />
            </Typography>
            <Typography variant="term" testId="card-term">
              {card.term}
            </Typography>
            {transcription ? (
              <Typography variant="flashHint" testId="card-transcription">
                {transcription}
              </Typography>
            ) : null}
            <Button variant="sound" testId="card-sound" onClick={playSound}>
              <FormattedMessage id="cards.listen" />
            </Button>
            {soundError ? (
              <Typography variant="error" testId="card-sound-error">
                <FormattedMessage id="cards.soundError" />
              </Typography>
            ) : null}
          </DeckStudyCard>
          <DeckStudyQuiz testId="quiz-panel">
            {choices.map((choice) => (
              <Button
                key={choice}
                variant="quiz"
                tone={quizChoiceTone(lastCheck, choice, card.definition)}
                testId={`quiz-choice-${choice}`}
                disabled={Boolean(lastCheck)}
                onClick={() => chooseTranslation(choice)}
              >
                {choice}
              </Button>
            ))}
          </DeckStudyQuiz>
          {lastCheck ? (
            <ResultBanner
              tone={quizBannerTone(lastCheck.correct)}
              testId="quiz-result"
            >
              <Typography variant="quiz">
                <FormattedMessage
                  id="cards.quizResult"
                  values={{
                    status: intl.formatMessage({
                      id: quizStatusId(lastCheck.correct),
                    }),
                    answer: card.definition,
                  }}
                />
              </Typography>
            </ResultBanner>
          ) : null}
          <DeckStudyActions>{quizFooter()}</DeckStudyActions>
        </DeckStudyLayout>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <DeckStudyLayout testId="deck-screen">
        <DeckStudyTop
          testId="deck-header"
          value={headerValue}
          step={step}
          back={back}
        />
        {banners}
        <DeckStudyCard look="study" testId="study-card">
          <Typography variant="studyTerm" testId="card-term">
            {card.term}
          </Typography>
          {transcription ? (
            <Typography variant="flashHint" testId="card-transcription">
              {transcription}
            </Typography>
          ) : null}
          {flipped ? (
            <Typography variant="definition" testId="card-definition">
              {card.definition}
            </Typography>
          ) : null}
          {soundError ? (
            <Typography variant="error" testId="card-sound-error">
              <FormattedMessage id="cards.soundError" />
            </Typography>
          ) : null}
          <DeckStudyTools>
            <DeckStudyTool look="sound" testId="card-sound" onClick={playSound}>
              <FormattedMessage id="cards.listen" />
            </DeckStudyTool>
            <DeckStudyTool look="flip" testId="card-flip" onClick={toggleFlip}>
              <FormattedMessage id={flipMessageId(flipped)} />
            </DeckStudyTool>
          </DeckStudyTools>
        </DeckStudyCard>
        <DeckStudyActions>
          <Button variant="secondary" testId="card-know" onClick={markKnown}>
            <FormattedMessage id="cards.know" />
          </Button>
          <Button variant="primary" testId="card-check" onClick={openQuiz}>
            <FormattedMessage id="cards.checkTranslation" />
          </Button>
        </DeckStudyActions>
        <DeckStudyLinks>
          <AppLink
            href={`/cards/${deck.id}/result`}
            variant="textWide"
            testId="deck-result-link"
          >
            <FormattedMessage id="cards.result" />
          </AppLink>
          {deleteLink()}
        </DeckStudyLinks>
      </DeckStudyLayout>
    </AppShell>
  );
}
