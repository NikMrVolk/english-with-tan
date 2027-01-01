"use client";

import { useMemo, useState } from "react";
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
        {deck.origin === "ready" ? "Готовый набор" : "Свой набор"} · выучено{" "}
        {learned} из {total}
      </Typography>
    </AppLink>
  );
}

export function CardsScreen() {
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
          Карточки
        </Typography>
        <Typography variant="lead">
          Готовые наборы и свои колоды. Прогресс хранится только в этом браузере.
        </Typography>
        <LearnECardsSaveBanner visible={saveFailed} />
        <Row look="toolbar">
          <Label look="search">
            Поиск по наборам
            <Input
              testId="cards-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Название или описание"
            />
          </Label>
          <AppLink href="/cards/new" variant="primary" testId="cards-create">
            Создать набор
          </AppLink>
        </Row>
        {!ready && (
          <Typography variant="note">Загружаем наборы.</Typography>
        )}
        {ready && searching && decks.length === 0 && (
          <EmptyState
            title="Ничего не нашлось"
            text="По этому запросу наборов нет. Сбрось поиск и посмотри список целиком."
            action={
              <Button
                variant="primary"
                testId="cards-search-reset"
                onClick={() => setQuery("")}
              >
                Сбросить поиск
              </Button>
            }
          />
        )}
        {ready && !(searching && decks.length === 0) && (
          <>
            {readyDecks.length > 0 && (
              <Stack look="section" as="section">
                <Typography as="h2">Готовые наборы</Typography>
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
                <Typography as="h2">Свои наборы</Typography>
                {ownDecks.length === 0 ? (
                  <EmptyState
                    title="Своих наборов пока нет"
                    text="Собери колоду из своих терминов и определений."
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
