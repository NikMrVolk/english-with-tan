"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { FormattedMessage, useIntl } from "react-intl";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Stack } from "@/components/ui/stack";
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
        <Stack testId="deck-result-screen">
          <Typography variant="note">
            <FormattedMessage id="cards.loadingResult" />
          </Typography>
        </Stack>
      </AppShell>
    );
  }

  if (!deck) {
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
  const progress = deckProgress(state, currentDeck.id);
  const learned = learnedCount(currentDeck, progress);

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
      <Stack testId="deck-result-screen">
        <AppLink
          href={`/cards/${deck.id}`}
          variant="text"
          testId="result-back"
        >
          <FormattedMessage id="cards.backDeck" />
        </AppLink>
        <Typography as="h1" variant="title">
          <FormattedMessage id="cards.result" />
        </Typography>
        <LearnECardsSaveBanner visible={saveFailed} />
        <Card look="result" as="section">
          <Typography as="h2">{deck.title}</Typography>
          <Typography testId="result-learned">
            <FormattedMessage
              id="cards.learnedCount"
              values={{ learned, total: deck.cards.length }}
            />
          </Typography>
        </Card>
        <Stack look="actions">
          <Button variant="primary" testId="result-repeat" onClick={repeatDeck}>
            <FormattedMessage id="cards.repeat" />
          </Button>
          <Button
            variant="secondary"
            testId="result-continue"
            onClick={continueDeck}
          >
            <FormattedMessage id="common.continue" />
          </Button>
          <Button
            variant="secondary"
            testId="result-restart"
            onClick={restartDeck}
          >
            <FormattedMessage id="cards.restart" />
          </Button>
        </Stack>
      </Stack>
    </AppShell>
  );
}
