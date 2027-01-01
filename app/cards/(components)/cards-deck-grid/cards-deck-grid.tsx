"use client";

import { Stack } from "@/components/ui/stack";
import {
  deckProgress,
  learnedCount,
} from "@/lib/learn-e-cards";
import type { LearnECardsState, LearnEDeck } from "@/lib/learn-e-cards-types";
import { CardsDeckTile } from "../cards-deck-tile/cards-deck-tile";

export function CardsDeckGrid({
  decks,
  state,
}: {
  decks: LearnEDeck[];
  state: LearnECardsState;
}) {
  return (
    <Stack look="grid">
      {decks.map((deck) => (
        <CardsDeckTile
          key={deck.id}
          deck={deck}
          learned={learnedCount(deck, deckProgress(state, deck.id))}
          total={deck.cards.length}
        />
      ))}
    </Stack>
  );
}
