"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormattedMessage, useIntl } from "react-intl";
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
  const intl = useIntl();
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
      setError("cards.saveFailed");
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
          <FormattedMessage id="cards.back" />
        </AppLink>
        <Typography as="h1" variant="title">
          <FormattedMessage id="cards.newTitle" />
        </Typography>
        <Typography variant="lead">
          <FormattedMessage id="cards.newLead" />
        </Typography>
        <LearnECardsSaveBanner visible={saveFailed} />
        <Card look="form" as="form" onSubmit={handleSubmit}>
          <Label>
            <FormattedMessage id="cards.fieldTitle" />
            <Input
              testId="deck-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </Label>
          <Label>
            <FormattedMessage id="cards.fieldDescription" />
            <Textarea
              testId="deck-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </Label>
          <Label>
            <FormattedMessage id="cards.fieldTerm" />
            <Input
              testId="card-term-input"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
            />
          </Label>
          <Label>
            <FormattedMessage id="cards.fieldDefinition" />
            <Input
              testId="card-definition-input"
              value={definition}
              onChange={(event) => setDefinition(event.target.value)}
            />
          </Label>
          <Button variant="secondary" testId="add-card" onClick={addCard}>
            <FormattedMessage id="cards.addCard" />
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
            <Typography variant="note">
              <FormattedMessage id="cards.noCards" />
            </Typography>
          )}
          {error ? (
            <Typography variant="error" testId="create-deck-error">
              {intl.formatMessage({ id: error })}
            </Typography>
          ) : null}
          <Button type="submit" variant="primary" testId="save-deck">
            <FormattedMessage id="cards.save" />
          </Button>
        </Card>
      </Stack>
    </AppShell>
  );
}
