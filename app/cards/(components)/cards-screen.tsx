"use client";

import { useMemo, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Row } from "@/components/ui/row";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import {
  deckProgress,
  learnedCount,
  searchDecks,
} from "@/lib/learn-e-cards";
import { useLearnECards } from "@/lib/learn-e-cards-storage";
import type { LearnEDeck } from "@/lib/learn-e-cards-types";

function DeckLink({
  deck,
  learned,
  total,
}: {
  deck: LearnEDeck;
  learned: number;
  total: number;
}) {
  return (
    <AppLink
      href={`/cards/${deck.id}`}
      variant="deck"
      testId={`deck-${deck.id}`}
    >
      <Typography as="h3">{deck.title}</Typography>
      <Typography>{deck.description}</Typography>
      <Typography variant="deckMeta">
        <FormattedMessage
          id={deck.origin === "ready" ? "cards.readyDeck" : "cards.ownDeck"}
        />{" "}
        ·{" "}
        <FormattedMessage
          id="cards.learnedOf"
          values={{ learned, total }}
        />
      </Typography>
    </AppLink>
  );
}

export function CardsScreen() {
  const intl = useIntl();
  const { ready, state, saveFailed } = useLearnECards();
  const [query, setQuery] = useState("");
  const decks = useMemo(() => searchDecks(state, query), [state, query]);
  const searching = query.trim().length > 0;
  const readyDecks = decks.filter((deck) => deck.origin === "ready");
  const ownDecks = decks.filter((deck) => deck.origin === "own");

  return (
    <AppShell>
      <Stack testId="cards-screen">
        <Typography as="h1" variant="title">
          <FormattedMessage id="nav.cards" />
        </Typography>
        <Typography variant="lead">
          <FormattedMessage id="cards.lead" />
        </Typography>
        <LearnECardsSaveBanner visible={saveFailed} />
        <Row look="toolbar">
          <Label look="search">
            <FormattedMessage id="cards.search" />
            <Input
              testId="cards-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={intl.formatMessage({ id: "cards.searchPlaceholder" })}
            />
          </Label>
          <AppLink href="/cards/new" variant="primary" testId="cards-create">
            <FormattedMessage id="cards.create" />
          </AppLink>
        </Row>
        {!ready && (
          <Typography variant="note">
            <FormattedMessage id="cards.loading" />
          </Typography>
        )}
        {ready && searching && decks.length === 0 && (
          <EmptyState
            title={intl.formatMessage({ id: "common.emptySearchTitle" })}
            text={intl.formatMessage({ id: "cards.emptySearch" })}
            action={
              <Button
                variant="primary"
                testId="cards-search-reset"
                onClick={() => setQuery("")}
              >
                <FormattedMessage id="common.resetSearch" />
              </Button>
            }
          />
        )}
        {ready && !(searching && decks.length === 0) && (
          <>
            {readyDecks.length > 0 && (
              <Stack look="section" as="section">
                <Typography as="h2">
                  <FormattedMessage id="cards.ready" />
                </Typography>
                <Stack look="grid">
                  {readyDecks.map((deck) => (
                    <DeckLink
                      key={deck.id}
                      deck={deck}
                      learned={learnedCount(deck, deckProgress(state, deck.id))}
                      total={deck.cards.length}
                    />
                  ))}
                </Stack>
              </Stack>
            )}
            {(ownDecks.length > 0 || !searching) && (
              <Stack look="section" as="section">
                <Typography as="h2">
                  <FormattedMessage id="cards.own" />
                </Typography>
                {ownDecks.length === 0 ? (
                  <EmptyState
                    title={intl.formatMessage({ id: "cards.ownEmptyTitle" })}
                    text={intl.formatMessage({ id: "cards.ownEmptyText" })}
                  />
                ) : (
                  <Stack look="grid">
                    {ownDecks.map((deck) => (
                      <DeckLink
                        key={deck.id}
                        deck={deck}
                        learned={learnedCount(
                          deck,
                          deckProgress(state, deck.id),
                        )}
                        total={deck.cards.length}
                      />
                    ))}
                  </Stack>
                )}
              </Stack>
            )}
          </>
        )}
      </Stack>
    </AppShell>
  );
}
