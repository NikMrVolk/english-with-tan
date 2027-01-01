"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { FormattedMessage, useIntl } from "react-intl";
import { AppShell } from "@/components/app-shell";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { DeleteDeckActions } from "@/components/ui/delete-deck-actions";
import { DeleteDeckArt } from "@/components/ui/delete-deck-art";
import { DeleteDeckCopy } from "@/components/ui/delete-deck-copy";
import { DeleteDeckLayout } from "@/components/ui/delete-deck-layout";
import { DeleteDeckSheet } from "@/components/ui/delete-deck-sheet";
import { Typography } from "@/components/ui/typography";
import { canDeleteDeck, findDeck } from "@/lib/learn-e-cards";
import { deleteOwnDeck, useLearnECards } from "@/lib/learn-e-cards-storage";

function DeleteBackLink({
  href,
  messageId,
}: {
  href: string;
  messageId: string;
}) {
  return (
    <AppLink href={href} variant="plain" testId="delete-deck-back">
      <span aria-hidden="true">←</span>
      <span>
        <FormattedMessage id={messageId} />
      </span>
    </AppLink>
  );
}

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
  const artLabel = intl.formatMessage({ id: "cards.deleteArt" });

  if (!ready) {
    return (
      <AppShell>
        <DeleteDeckLayout testId="delete-deck-screen">
          <Typography variant="note">
            <FormattedMessage id="cards.loadingDeck" />
          </Typography>
        </DeleteDeckLayout>
      </AppShell>
    );
  }

  if (!deck) {
    return (
      <AppShell>
        <DeleteDeckLayout
          testId="deck-missing-screen"
          back={<DeleteBackLink href="/cards" messageId="cards.back" />}
        >
          <DeleteDeckSheet>
            <DeleteDeckArt label={artLabel} testId="delete-deck-art" />
            <DeleteDeckCopy
              title={<FormattedMessage id="cards.missingTitle" />}
              text={<FormattedMessage id="cards.missingText" />}
            />
            <DeleteDeckActions look="back">
              <AppLink href="/cards" variant="primary">
                <FormattedMessage id="cards.back" />
              </AppLink>
            </DeleteDeckActions>
          </DeleteDeckSheet>
        </DeleteDeckLayout>
      </AppShell>
    );
  }

  if (!canDeleteDeck(deck)) {
    return (
      <AppShell>
        <DeleteDeckLayout
          testId="delete-deck-screen"
          back={
            <DeleteBackLink
              href={`/cards/${deck.id}`}
              messageId="cards.backDeck"
            />
          }
        >
          <LearnECardsSaveBanner visible={saveFailed} />
          <DeleteDeckSheet>
            <DeleteDeckArt label={artLabel} testId="delete-deck-art" />
            <DeleteDeckCopy
              title={<FormattedMessage id="cards.readyDeleteTitle" />}
              text={<FormattedMessage id="cards.readyDeleteText" />}
            />
            <DeleteDeckActions look="back">
              <AppLink href={`/cards/${deck.id}`} variant="primary">
                <FormattedMessage id="cards.backDeck" />
              </AppLink>
            </DeleteDeckActions>
          </DeleteDeckSheet>
        </DeleteDeckLayout>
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
      <DeleteDeckLayout
        testId="delete-deck-screen"
        back={
          <DeleteBackLink
            href={`/cards/${deck.id}`}
            messageId="cards.backDeck"
          />
        }
      >
        <LearnECardsSaveBanner visible={saveFailed} />
        <DeleteDeckSheet>
          <DeleteDeckArt label={artLabel} testId="delete-deck-art" />
          <DeleteDeckCopy
            title={<FormattedMessage id="cards.deleteTitle" />}
            text={
              <FormattedMessage
                id="cards.deleteText"
                values={{ title: deck.title }}
              />
            }
          />
          <DeleteDeckActions>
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
              <FormattedMessage id="cards.keepDeck" />
            </AppLink>
          </DeleteDeckActions>
        </DeleteDeckSheet>
      </DeleteDeckLayout>
    </AppShell>
  );
}
