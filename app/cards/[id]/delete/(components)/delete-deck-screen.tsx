"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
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
        <Stack testId="delete-deck-screen">
          <Typography variant="note">Загружаем набор.</Typography>
        </Stack>
      </AppShell>
    );
  }

  if (!deck) {
    return (
      <AppShell>
        <Stack testId="deck-missing-screen">
          <EmptyState
            title="Набор не найден"
            text="Этой колоды нет в этом браузере. Вернись к списку наборов."
            action={
              <AppLink href="/cards" variant="primary">
                К наборам
              </AppLink>
            }
          />
        </Stack>
      </AppShell>
    );
  }

  if (!canDeleteDeck(deck)) {
    return (
      <AppShell>
        <Stack testId="delete-deck-screen">
          <EmptyState
            title="Готовый набор нельзя удалить"
            text="Удалить можно только свой набор, и только в этом браузере."
            action={
              <AppLink href={`/cards/${deck.id}`} variant="primary">
                К набору
              </AppLink>
            }
          />
        </Stack>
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
      <Stack testId="delete-deck-screen">
        <Typography as="h1" variant="title">
          Удалить набор?
        </Typography>
        <LearnECardsSaveBanner visible={saveFailed} />
        <Card look="confirm" as="section">
          <Typography as="h2">{deck.title}</Typography>
          <Typography>
            Набор хранится только в этом браузере. Вместе с ним удалится его
            прогресс. Курсы и другие наборы останутся.
          </Typography>
        </Card>
        <Stack look="actions">
          <Button
            variant="primary"
            testId="delete-deck-confirm"
            onClick={confirmDelete}
          >
            Удалить набор
          </Button>
          <AppLink
            href={`/cards/${deck.id}`}
            variant="secondary"
            testId="delete-deck-cancel"
          >
            Отмена
          </AppLink>
        </Stack>
      </Stack>
    </AppShell>
  );
}
