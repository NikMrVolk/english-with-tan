"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { List } from "@/components/ui/list";
import { Stack } from "@/components/ui/stack";
import { Textarea } from "@/components/ui/textarea";
import { Typography } from "@/components/ui/typography";
import { validateCardDraft, validateDeckDraft } from "@/lib/learn-e-cards";
import { createOwnDeck, useLearnECards } from "@/lib/learn-e-cards-storage";
import type { LearnECardDraft } from "@/lib/learn-e-cards-types";

export function CreateDeckScreen() {
  const router = useRouter();
  const { saveFailed } = useLearnECards();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [term, setTerm] = useState("");
  const [definition, setDefinition] = useState("");
  const [cards, setCards] = useState<LearnECardDraft[]>([]);
  const [error, setError] = useState<string | null>(null);

  function addCard() {
    const draft = { term, definition };
    const cardError = validateCardDraft(draft);
    if (cardError) {
      setError(cardError);
      return;
    }
    setCards((current) => [...current, draft]);
    setTerm("");
    setDefinition("");
    setError(null);
  }

  function saveDeck() {
    const draft = { title, description, cards };
    const draftError = validateDeckDraft(draft);
    if (draftError) {
      setError(draftError);
      return;
    }
    const deckId = createOwnDeck(draft);
    if (!deckId) {
      setError("Набор не сохранён. Браузер не дал записать данные.");
      return;
    }
    router.push(`/cards/${deckId}`);
  }

  function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault();
    saveDeck();
  }

  return (
    <AppShell>
      <Stack testId="create-deck-screen">
        <AppLink href="/cards" variant="text" testId="create-deck-back">
          К наборам
        </AppLink>
        <Typography as="h1" variant="title">
          Новый набор
        </Typography>
        <Typography variant="lead">
          Название и описание можно писать по-русски. Термин — на английском,
          определение — перевод на русский.
        </Typography>
        <LearnECardsSaveBanner visible={saveFailed} />
        <Card look="form" as="form" onSubmit={handleSubmit}>
          <Label>
            Название
            <Input
              testId="deck-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </Label>
          <Label>
            Описание
            <Textarea
              testId="deck-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </Label>
          <Label>
            Термин
            <Input
              testId="card-term-input"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
            />
          </Label>
          <Label>
            Определение
            <Input
              testId="card-definition-input"
              value={definition}
              onChange={(event) => setDefinition(event.target.value)}
            />
          </Label>
          <Button variant="secondary" testId="add-card" onClick={addCard}>
            Добавить карточку
          </Button>
          {cards.length > 0 ? (
            <List testId="draft-card-list">
              {cards.map((card, index) => (
                <li key={`${card.term}-${index}`}>
                  <strong>{card.term}</strong>
                  <span>{card.definition}</span>
                </li>
              ))}
            </List>
          ) : (
            <Typography variant="note">Карточек пока нет.</Typography>
          )}
          {error ? (
            <Typography variant="error" testId="create-deck-error">
              {error}
            </Typography>
          ) : null}
          <Button type="submit" variant="primary" testId="save-deck">
            Сохранить
          </Button>
        </Card>
      </Stack>
    </AppShell>
  );
}
