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
import { searchDecks } from "@/lib/learn-e-cards";
import { useLearnECards } from "@/lib/learn-e-cards-storage";
import { CardsDeckSection } from "../cards-deck-section/cards-deck-section";

export function CardsScreen() {
  const intl = useIntl();
  const { ready, state, saveFailed } = useLearnECards();
  const [query, setQuery] = useState("");
  const decks = useMemo(() => searchDecks(state, query), [state, query]);
  const searching = query.trim().length > 0;
  const readyDecks = decks.filter((deck) => deck.origin === "ready");
  const ownDecks = decks.filter((deck) => deck.origin === "own");
  const emptySearch = ready && searching && decks.length === 0;
  const showLists = ready && !emptySearch;
  const showOwn = ownDecks.length > 0 || !searching;

  return (
    <AppShell>
      <Stack look="cardsList" testId="cards-screen">
        <Typography as="h1" variant="title">
          <FormattedMessage id="nav.cards" />
        </Typography>
        <Typography variant="cardsLead">
          <FormattedMessage id="cards.lead" />
        </Typography>
        <LearnECardsSaveBanner visible={saveFailed} />
        <Row look="toolbar">
          <Label look="toolbar">
            <FormattedMessage id="cards.search" />
            <Input
              look="cardsSearch"
              testId="cards-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={intl.formatMessage({ id: "cards.searchPlaceholder" })}
            />
          </Label>
          <AppLink
            href="/cards/new"
            variant="primary"
            size="toolbar"
            testId="cards-create"
          >
            <FormattedMessage id="cards.create" />
          </AppLink>
        </Row>
        {!ready && (
          <Typography variant="note">
            <FormattedMessage id="cards.loading" />
          </Typography>
        )}
        {emptySearch && (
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
        {showLists && readyDecks.length > 0 && (
          <CardsDeckSection
            titleId="cards.ready"
            decks={readyDecks}
            state={state}
          />
        )}
        {showLists && showOwn && (
          <CardsDeckSection
            titleId="cards.own"
            decks={ownDecks}
            state={state}
            emptyTitleId="cards.ownEmptyTitle"
            emptyTextId="cards.ownEmptyText"
          />
        )}
      </Stack>
    </AppShell>
  );
}
