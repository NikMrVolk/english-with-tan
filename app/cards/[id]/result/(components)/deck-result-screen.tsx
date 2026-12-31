"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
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
  const { id: deckId } = use(params);
  const router = useRouter();
  const { ready, state, saveFailed } = useLearnECards();
  const deck = findDeck(state, deckId);

  if (!ready) {
    return (
      <AppShell>
        <div className="page-stack" data-testid="deck-result-screen">
          <p className="cards-note">Загружаем итог.</p>
        </div>
      </AppShell>
    );
  }

  if (!deck) {
    return (
      <AppShell>
        <div className="page-stack" data-testid="deck-missing-screen">
          <EmptyState
            title="Набор не найден"
            text="Этой колоды нет в этом браузере. Вернись к списку наборов."
            action={
              <Link href="/cards" className="btn-primary">
                К наборам
              </Link>
            }
          />
        </div>
      </AppShell>
    );
  }

  const currentDeck = deck;
  const progress = deckProgress(state, currentDeck.id);
  const learned = learnedCount(currentDeck, progress);

  function openDeck() {
    router.push(`/cards/${currentDeck.id}`);
  }

  return (
    <AppShell>
      <div className="page-stack" data-testid="deck-result-screen">
        <Link
          href={`/cards/${deck.id}`}
          className="text-link"
          data-testid="result-back"
        >
          К набору
        </Link>
        <h1 className="page-title">Итог набора</h1>
        <LearnECardsSaveBanner visible={saveFailed} />
        <section className="result-card">
          <h2>{deck.title}</h2>
          <p data-testid="result-learned">
            Выучено {learned} из {deck.cards.length}
          </p>
        </section>
        <div className="cards-actions">
          <button
            type="button"
            className="btn-primary"
            data-testid="result-repeat"
            onClick={() => {
              if (setDeckIndex(deck.id, 0)) {
                openDeck();
              }
            }}
          >
            Повторить
          </button>
          <button
            type="button"
            className="btn-secondary"
            data-testid="result-continue"
            onClick={() => {
              if (setDeckIndex(deck.id, continueDeckIndex(deck.id))) {
                openDeck();
              }
            }}
          >
            Продолжить
          </button>
          <button
            type="button"
            className="btn-secondary"
            data-testid="result-restart"
            onClick={() => {
              if (resetDeckProgress(deck.id)) {
                openDeck();
              }
            }}
          >
            Начать сначала
          </button>
        </div>
      </div>
    </AppShell>
  );
}
