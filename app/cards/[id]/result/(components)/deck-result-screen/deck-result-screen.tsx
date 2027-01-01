"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { FormattedMessage, useIntl } from "react-intl";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { DeckResultActions } from "@/components/ui/deck-result-actions";
import { DeckResultArt } from "@/components/ui/deck-result-art";
import { DeckResultCard } from "@/components/ui/deck-result-card";
import { DeckResultCopy } from "@/components/ui/deck-result-copy";
import { DeckResultLayout } from "@/components/ui/deck-result-layout";
import { Typography } from "@/components/ui/typography";
import {
  deckProgress,
  findDeck,
  learnedCount,
} from "@/lib/learn-e-cards";
import {
  continueDeckIndex,
  resetDeckProgress,
  setDeckIndex,
  useLearnECards,
} from "@/lib/learn-e-cards-storage";

export function DeckResultScreen({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const intl = useIntl();
  const { id: deckId } = use(params);
  const router = useRouter();
  const { ready, state, saveFailed } = useLearnECards();
  const deck = findDeck(state, deckId);

  if (!ready) {
    return (
      <AppShell>
        <DeckResultLayout testId="deck-result-screen">
          <Typography variant="note">
            <FormattedMessage id="cards.loadingResult" />
          </Typography>
        </DeckResultLayout>
      </AppShell>
    );
  }

  if (!deck) {
    return (
      <AppShell>
        <DeckResultLayout testId="deck-missing-screen">
          <EmptyState
            title={intl.formatMessage({ id: "cards.missingTitle" })}
            text={intl.formatMessage({ id: "cards.missingText" })}
            action={
              <AppLink href="/cards" variant="primary">
                <FormattedMessage id="cards.back" />
              </AppLink>
            }
          />
        </DeckResultLayout>
      </AppShell>
    );
  }

  const currentDeck = deck;
  const progress = deckProgress(state, currentDeck.id);
  const learned = learnedCount(currentDeck, progress);
  const remaining = currentDeck.cards.length - learned;
  const currentNumber = Math.min(progress.index + 1, currentDeck.cards.length);

  function openDeck() {
    router.push(`/cards/${currentDeck.id}`);
  }

  function repeatDeck() {
    if (setDeckIndex(currentDeck.id, 0)) {
      openDeck();
    }
  }

  function continueDeck() {
    if (setDeckIndex(currentDeck.id, continueDeckIndex(currentDeck.id))) {
      openDeck();
    }
  }

  function restartDeck() {
    if (resetDeckProgress(currentDeck.id)) {
      openDeck();
    }
  }

  return (
    <AppShell>
      <DeckResultLayout
        testId="deck-result-screen"
        back={
          <AppLink
            href={`/cards/${deck.id}`}
            variant="plain"
            testId="result-back"
          >
            <span aria-hidden="true">←</span>
            <span>
              <FormattedMessage id="cards.backDeck" />
            </span>
          </AppLink>
        }
      >
        <LearnECardsSaveBanner visible={saveFailed} />
        <DeckResultArt
          label={intl.formatMessage({ id: "cards.resultArt" })}
          testId="result-art"
        />
        <DeckResultCopy
          kicker={<FormattedMessage id="cards.result" />}
          title={deck.title}
        />
        <DeckResultCard>
          <Typography testId="result-learned">
            <FormattedMessage
              id="cards.learnedCount"
              values={{ learned, total: deck.cards.length }}
            />
          </Typography>
          <Typography variant="note">
            <FormattedMessage
              id="cards.remaining"
              values={{ remaining }}
            />
          </Typography>
          <Typography variant="note">
            <FormattedMessage
              id="cards.currentCard"
              values={{ current: currentNumber, total: deck.cards.length }}
            />
          </Typography>
        </DeckResultCard>
        <DeckResultActions>
          <Button
            variant="primary"
            testId="result-continue"
            onClick={continueDeck}
          >
            <FormattedMessage id="common.continue" />
          </Button>
          <Button
            variant="secondary"
            testId="result-repeat"
            onClick={repeatDeck}
          >
            <FormattedMessage id="cards.repeat" />
          </Button>
          <Button
            variant="secondary"
            testId="result-restart"
            onClick={restartDeck}
          >
            <FormattedMessage id="cards.restart" />
          </Button>
        </DeckResultActions>
      </DeckResultLayout>
    </AppShell>
  );
}
