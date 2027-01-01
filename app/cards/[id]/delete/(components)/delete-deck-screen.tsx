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
import { canDeleteDeck, findDeck } from "@/lib/learn-e-cards";
import { deleteOwnDeck, useLearnECards } from "@/lib/learn-e-cards-storage";

export function DeleteDeckScreen({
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
        <Stack testId="delete-deck-screen">
          <Typography variant="note">
            <FormattedMessage id="cards.loadingDeck" />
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

  if (!canDeleteDeck(deck)) {
    return (
      <AppShell>
        <Stack testId="delete-deck-screen">
          <EmptyState
            title={intl.formatMessage({ id: "cards.readyDeleteTitle" })}
            text={intl.formatMessage({ id: "cards.readyDeleteText" })}
            action={
              <AppLink href={`/cards/${deck.id}`} variant="primary">
                <FormattedMessage id="cards.backDeck" />
              </AppLink>
            }
          />
        </Stack>
      </AppShell>
    );
  }

  function confirmDelete() {
    if (deleteOwnDeck(deckId)) {
      router.push("/cards");
    }
  }

  return (
    <AppShell>
      <Stack testId="delete-deck-screen">
        <Typography as="h1" variant="title">
          <FormattedMessage id="cards.deleteTitle" />
        </Typography>
        <LearnECardsSaveBanner visible={saveFailed} />
        <Card look="confirm" as="section">
          <Typography as="h2">{deck.title}</Typography>
          <Typography>
            <FormattedMessage id="cards.deleteText" />
          </Typography>
        </Card>
        <Stack look="actions">
          <Button
            variant="primary"
            testId="delete-deck-confirm"
            onClick={confirmDelete}
          >
            <FormattedMessage id="cards.deleteConfirm" />
          </Button>
          <AppLink
            href={`/cards/${deck.id}`}
            variant="secondary"
            testId="delete-deck-cancel"
          >
            <FormattedMessage id="cards.cancel" />
          </AppLink>
        </Stack>
      </Stack>
    </AppShell>
  );
}
