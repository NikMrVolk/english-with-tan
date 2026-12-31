"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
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
    <Link
      href={`/cards/${deck.id}`}
      className="deck-card"
      data-testid={`deck-${deck.id}`}
    >
      <h3>{deck.title}</h3>
      <p>{deck.description}</p>
      <p className="deck-meta">
        {deck.origin === "ready" ? "Готовый набор" : "Свой набор"} · выучено{" "}
        {learned} из {total}
      </p>
    </Link>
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
      <div className="page-stack" data-testid="cards-screen">
        <h1 className="page-title">Карточки</h1>
        <p className="page-lead">
          Готовые наборы и свои колоды. Прогресс хранится только в этом браузере.
        </p>
        <LearnECardsSaveBanner visible={saveFailed} />
        <div className="cards-toolbar">
          <label className="search-field">
            Поиск по наборам
            <input
              data-testid="cards-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Название или описание"
            />
          </label>
          <Link href="/cards/new" className="btn-primary" data-testid="cards-create">
            Создать набор
          </Link>
        </div>
        {!ready ? (
          <p className="cards-note">Загружаем наборы.</p>
        ) : searching && decks.length === 0 ? (
          <EmptyState
            title="Ничего не нашлось"
            text="По этому запросу наборов нет. Сбрось поиск и посмотри список целиком."
            action={
              <button
                type="button"
                className="btn-primary"
                data-testid="cards-search-reset"
                onClick={() => setQuery("")}
              >
                Сбросить поиск
              </button>
            }
          />
        ) : (
          <>
            {readyDecks.length > 0 ? (
              <section className="cards-section">
                <h2>Готовые наборы</h2>
                <div className="cards-grid">
                  {readyDecks.map((deck) => (
                    <DeckLink
                      key={deck.id}
                      deck={deck}
                      learned={learnedCount(deck, deckProgress(state, deck.id))}
                      total={deck.cards.length}
                    />
                  ))}
                </div>
              </section>
            ) : null}
            {ownDecks.length > 0 || !searching ? (
              <section className="cards-section">
                <h2>Свои наборы</h2>
                {ownDecks.length === 0 ? (
                  <EmptyState
                    title="Своих наборов пока нет"
                    text="Собери колоду из своих терминов и определений."
                  />
                ) : (
                  <div className="cards-grid">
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
                  </div>
                )}
              </section>
            ) : null}
          </>
        )}
      </div>
    </AppShell>
  );
}
