"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
import { canDeleteDeck, findDeck } from "@/lib/learn-e-cards";
import { deleteOwnDeck, useLearnECards } from "@/lib/learn-e-cards-storage";

export function DeleteDeckScreen({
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
        <div className="page-stack" data-testid="delete-deck-screen">
          <p className="cards-note">Загружаем набор.</p>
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

  if (!canDeleteDeck(deck)) {
    return (
      <AppShell>
        <div className="page-stack" data-testid="delete-deck-screen">
          <EmptyState
            title="Готовый набор нельзя удалить"
            text="Удалить можно только свой набор, и только в этом браузере."
            action={
              <Link href={`/cards/${deck.id}`} className="btn-primary">
                К набору
              </Link>
            }
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="page-stack" data-testid="delete-deck-screen">
        <h1 className="page-title">Удалить набор?</h1>
        <LearnECardsSaveBanner visible={saveFailed} />
        <section className="confirm-card">
          <h2>{deck.title}</h2>
          <p>
            Набор хранится только в этом браузере. Вместе с ним удалится его
            прогресс. Курсы и другие наборы останутся.
          </p>
        </section>
        <div className="cards-actions">
          <button
            type="button"
            className="btn-primary"
            data-testid="delete-deck-confirm"
            onClick={() => {
              if (deleteOwnDeck(deck.id)) {
                router.push("/cards");
              }
            }}
          >
            Удалить набор
          </button>
          <Link
            href={`/cards/${deck.id}`}
            className="btn-secondary"
            data-testid="delete-deck-cancel"
          >
            Отмена
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
