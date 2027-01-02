"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormattedMessage, useIntl } from "react-intl";
import { AppShell } from "@/components/app-shell";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { CreateDeckBanner } from "@/components/ui/create-deck-banner";
import { CreateDeckDraft } from "@/components/ui/create-deck-draft";
import { CreateDeckField } from "@/components/ui/create-deck-field";
import { CreateDeckFields } from "@/components/ui/create-deck-fields";
import { CreateDeckForm } from "@/components/ui/create-deck-form";
import { CreateDeckLayout } from "@/components/ui/create-deck-layout";
import { CreateDeckPanel } from "@/components/ui/create-deck-panel";
import { CreateDeckSave } from "@/components/ui/create-deck-save";
import { CreateDeckTop } from "@/components/ui/create-deck-top";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Typography } from "@/components/ui/typography";
import {
  normalizeDraftText,
  validateCardDraft,
  validateDeckDraft,
} from "@/lib/learn-e-cards";
import { createOwnDeck, useLearnECards } from "@/lib/learn-e-cards-storage";
import type { LearnECardDraft } from "@/lib/learn-e-cards-types";

type FieldErrors = {
  title?: string;
  term?: string;
  definition?: string;
  cards?: string;
};

function FieldError({
  messageId,
  testId,
}: {
  messageId?: string;
  testId: string;
}) {
  if (!messageId) {
    return null;
  }

  return (
    <Typography variant="error" testId={testId}>
      <FormattedMessage id={messageId} />
    </Typography>
  );
}

export function CreateDeckScreen() {
  const intl = useIntl();
  const router = useRouter();
  const { saveFailed } = useLearnECards();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [term, setTerm] = useState("");
  const [definition, setDefinition] = useState("");
  const [cards, setCards] = useState<LearnECardDraft[]>([]);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);

  function changeTitle(value: string) {
    setTitle(value);
    setFieldErrors((current) => ({ ...current, title: undefined }));
  }

  function changeTerm(value: string) {
    setTerm(value);
    setFieldErrors((current) => ({ ...current, term: undefined }));
  }

  function changeDefinition(value: string) {
    setDefinition(value);
    setFieldErrors((current) => ({ ...current, definition: undefined }));
  }

  function addCard() {
    const draft = { term, definition };
    const nextErrors: FieldErrors = {};
    if (!normalizeDraftText(term)) {
      nextErrors.term = "cards.error.term";
    }
    if (!normalizeDraftText(definition)) {
      nextErrors.definition = "cards.error.definition";
    }
    const cardError = validateCardDraft(draft);
    if (cardError) {
      setFieldErrors(nextErrors);
      setError(null);
      return;
    }
    setCards((current) => [...current, draft]);
    setTerm("");
    setDefinition("");
    setFieldErrors({});
    setError(null);
  }

  function collectCardsForSave(): LearnECardDraft[] | null {
    const pendingTerm = normalizeDraftText(term);
    const pendingDefinition = normalizeDraftText(definition);
    if (!pendingTerm && !pendingDefinition) {
      return cards;
    }
    const draft = { term, definition };
    const cardError = validateCardDraft(draft);
    if (cardError) {
      setFieldErrors({
        term: pendingTerm ? undefined : "cards.error.term",
        definition: pendingDefinition ? undefined : "cards.error.definition",
      });
      setError(null);
      return null;
    }
    return [...cards, draft];
  }

  function saveDeck() {
    const nextCards = collectCardsForSave();
    if (!nextCards) {
      return;
    }

    const nextErrors: FieldErrors = {};
    if (!normalizeDraftText(title)) {
      nextErrors.title = "cards.error.title";
    }
    if (nextCards.length === 0) {
      nextErrors.cards = "cards.error.empty";
      if (!normalizeDraftText(term)) {
        nextErrors.term = "cards.error.term";
      }
      if (!normalizeDraftText(definition)) {
        nextErrors.definition = "cards.error.definition";
      }
    }

    const draft = { title, description, cards: nextCards };
    const draftError = validateDeckDraft(draft);
    if (draftError) {
      setFieldErrors(nextErrors);
      setError(null);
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
      <CreateDeckLayout testId="create-deck-screen">
        <CreateDeckTop
          title={intl.formatMessage({ id: "cards.newTitle" })}
          count={intl.formatMessage(
            { id: "cards.countShort" },
            { count: cards.length },
          )}
          back={
            <BackLink
              href="/cards"
              look="round"
              icon="×"
              testId="create-deck-back"
            >
              <FormattedMessage id="cards.back" />
            </BackLink>
          }
        />
        <CreateDeckBanner>
          <LearnECardsSaveBanner visible={saveFailed} />
        </CreateDeckBanner>
        <CreateDeckForm onSubmit={handleSubmit}>
          <CreateDeckFields>
            <CreateDeckField label={<FormattedMessage id="cards.fieldTitle" />}>
              <Input
                look="deck"
                invalid={Boolean(fieldErrors.title)}
                testId="deck-title"
                value={title}
                placeholder={intl.formatMessage({
                  id: "cards.titlePlaceholder",
                })}
                onChange={(event) => changeTitle(event.target.value)}
              />
            </CreateDeckField>
            <FieldError messageId={fieldErrors.title} testId="deck-title-error" />
            <CreateDeckField
              label={<FormattedMessage id="cards.fieldDescription" />}
              showLabel
            >
              <Textarea
                testId="deck-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </CreateDeckField>
            <Typography variant="note">
              <FormattedMessage id="cards.newHint" />
            </Typography>
            <CreateDeckPanel>
              <CreateDeckField label={<FormattedMessage id="cards.fieldTerm" />}>
                <Input
                  look="deckPanel"
                  invalid={Boolean(fieldErrors.term)}
                  testId="card-term-input"
                  value={term}
                  placeholder={intl.formatMessage({
                    id: "cards.termPlaceholder",
                  })}
                  onChange={(event) => changeTerm(event.target.value)}
                />
              </CreateDeckField>
              <FieldError messageId={fieldErrors.term} testId="card-term-error" />
              <CreateDeckField
                label={<FormattedMessage id="cards.fieldDefinition" />}
              >
                <Input
                  look="deckPanel"
                  invalid={Boolean(fieldErrors.definition)}
                  testId="card-definition-input"
                  value={definition}
                  placeholder={intl.formatMessage({
                    id: "cards.definitionPlaceholder",
                  })}
                  onChange={(event) => changeDefinition(event.target.value)}
                />
              </CreateDeckField>
              <FieldError
                messageId={fieldErrors.definition}
                testId="card-definition-error"
              />
            </CreateDeckPanel>
            <Button variant="textStrong" testId="add-card" onClick={addCard}>
              <FormattedMessage id="cards.addCard" />
            </Button>
            {cards.length > 0 ? (
              <CreateDeckDraft cards={cards} testId="draft-card-list" />
            ) : (
              <Typography variant="note">
                <FormattedMessage id="cards.noCards" />
              </Typography>
            )}
            <FieldError
              messageId={fieldErrors.cards}
              testId="deck-cards-error"
            />
            <FieldError messageId={error ?? undefined} testId="create-deck-error" />
          </CreateDeckFields>
          <CreateDeckSave testId="create-deck-save-bar">
            <Button type="submit" variant="primary" testId="save-deck">
              <FormattedMessage id="cards.save" />
            </Button>
          </CreateDeckSave>
        </CreateDeckForm>
      </CreateDeckLayout>
    </AppShell>
  );
}
