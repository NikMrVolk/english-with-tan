"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { LearnECardsSaveBanner } from "@/components/learn-e-cards-save-banner";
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

  return (
    <AppShell>
      <div className="page-stack" data-testid="create-deck-screen">
        <Link href="/cards" className="text-link" data-testid="create-deck-back">
          К наборам
        </Link>
        <h1 className="page-title">Новый набор</h1>
        <p className="page-lead">
          Название и описание можно писать по-русски. Термин — на английском,
          определение — перевод на русский.
        </p>
        <LearnECardsSaveBanner visible={saveFailed} />
        <form
          className="cards-form"
          onSubmit={(event) => {
            event.preventDefault();
            saveDeck();
          }}
        >
          <label>
            Название
            <input
              data-testid="deck-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <label>
            Описание
            <textarea
              data-testid="deck-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
          <label>
            Термин
            <input
              data-testid="card-term-input"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
            />
          </label>
          <label>
            Определение
            <input
              data-testid="card-definition-input"
              value={definition}
              onChange={(event) => setDefinition(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="btn-secondary"
            data-testid="add-card"
            onClick={addCard}
          >
            Добавить карточку
          </button>
          {cards.length > 0 ? (
            <ul className="draft-list" data-testid="draft-card-list">
              {cards.map((card, index) => (
                <li key={`${card.term}-${index}`}>
                  <strong>{card.term}</strong>
                  <span>{card.definition}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="cards-note">Карточек пока нет.</p>
          )}
          {error ? (
            <p className="cards-error" data-testid="create-deck-error">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn-primary" data-testid="save-deck">
            Сохранить
          </button>
        </form>
      </div>
    </AppShell>
  );
}
