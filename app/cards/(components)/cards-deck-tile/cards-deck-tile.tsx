"use client";

import { FormattedMessage } from "react-intl";
import { AppLink } from "@/components/ui/app-link";
import { Progress } from "@/components/ui/progress";
import { Typography } from "@/components/ui/typography";
import type { LearnEDeck } from "@/lib/learn-e-cards-types";

function deckProgressValue(learned: number, total: number) {
  if (total === 0) {
    return 0;
  }
  return Math.round((learned / total) * 100);
}

export function CardsDeckTile({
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
      <Typography as="h3" variant="tileTitle">
        {deck.title}
      </Typography>
      <Typography variant="tileMeta">
        <FormattedMessage id="cards.cardCount" values={{ count: total }} />
      </Typography>
      <Typography variant="tileProgress">
        <FormattedMessage
          id="cards.learnedOf"
          values={{ learned, total }}
        />
      </Typography>
      <Progress value={deckProgressValue(learned, total)} look="deck" />
    </AppLink>
  );
}
