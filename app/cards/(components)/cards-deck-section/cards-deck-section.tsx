"use client";

import { FormattedMessage, useIntl } from "react-intl";
import { EmptyState } from "@/components/empty-state";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import type { LearnECardsState, LearnEDeck } from "@/lib/learn-e-cards-types";
import { CardsDeckGrid } from "../cards-deck-grid/cards-deck-grid";

export function CardsDeckSection({
  titleId,
  decks,
  state,
  emptyTitleId,
  emptyTextId,
}: {
  titleId: string;
  decks: LearnEDeck[];
  state: LearnECardsState;
  emptyTitleId?: string;
  emptyTextId?: string;
}) {
  const intl = useIntl();

  return (
    <Stack look="section" as="section">
      <Typography as="h2" variant="sectionHeading">
        <FormattedMessage id={titleId} />
      </Typography>
      {decks.length === 0 ? (
        <EmptyState
          title={intl.formatMessage({
            id: emptyTitleId ?? "cards.ownEmptyTitle",
          })}
          text={intl.formatMessage({
            id: emptyTextId ?? "cards.ownEmptyText",
          })}
          titleVariant="sectionHeading"
        />
      ) : (
        <CardsDeckGrid decks={decks} state={state} />
      )}
    </Stack>
  );
}
