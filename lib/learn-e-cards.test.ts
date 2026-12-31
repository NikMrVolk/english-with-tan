import assert from "node:assert/strict";
import { test } from "node:test";
import {
  READY_DECKS,
  checkTranslation,
  emptyCardsState,
  findDeck,
  learnedCount,
  quizChoices,
  searchDecks,
  validateDeckDraft,
} from "./learn-e-cards";
import {
  LEARN_E_CARDS_STORAGE_KEY,
  continueDeckIndex,
  createOwnDeck,
  deleteOwnDeck,
  getLearnECardsSnapshot,
  loadLearnECardsState,
  markCardKnown,
  recordCardCheck,
  resetDeckProgress,
  resetLearnECardsClientForTests,
  saveLearnECardsState,
  setDeckIndex,
} from "./learn-e-cards-storage";
import { LEARN_E_STORAGE_KEY } from "./learn-e-storage";

type MemoryStorage = {
  store: Map<string, string>;
  failWrites: boolean;
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

function installMemoryStorage(): MemoryStorage {
  const memory: MemoryStorage = {
    store: new Map<string, string>(),
    failWrites: false,
    getItem(key: string) {
      return memory.store.has(key) ? memory.store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      if (memory.failWrites) {
        throw new Error("quota");
      }
      memory.store.set(key, value);
    },
    removeItem(key: string) {
      memory.store.delete(key);
    },
  };

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage: memory },
  });
  resetLearnECardsClientForTests();
  return memory;
}

test("ready decks are original and searchable", () => {
  assert.equal(READY_DECKS.length >= 3, true);
  const titles = READY_DECKS.map((deck) => deck.title);
  assert.equal(new Set(titles).size, titles.length);
  for (const deck of READY_DECKS) {
    assert.equal(deck.origin, "ready");
    assert.equal(deck.cards.length > 0, true);
    for (const card of deck.cards) {
      assert.equal(card.term.length > 0, true);
      assert.equal(card.definition.length > 0, true);
    }
  }

  const found = searchDecks(emptyCardsState(), "кухне");
  assert.equal(found.some((deck) => deck.id === "ready-kitchen-morning"), true);
  assert.deepEqual(searchDecks(emptyCardsState(), "xyz-no-match"), []);
});

test("empty search query returns every deck", () => {
  const state = emptyCardsState();
  assert.equal(searchDecks(state, "   ").length, READY_DECKS.length);
});

test("quiz choices include the correct translation", () => {
  const deck = READY_DECKS[0];
  const card = deck.cards[0];
  const choices = quizChoices(deck, card, READY_DECKS);
  assert.equal(choices.includes(card.definition), true);
  assert.equal(choices.length >= 2, true);
  assert.equal(checkTranslation(card.definition, card.definition), true);
  assert.equal(checkTranslation("неверный", card.definition), false);
});

test("draft validation rejects empty title and cards", () => {
  assert.equal(
    validateDeckDraft({ title: " ", description: "", cards: [] }),
    "Укажи название набора.",
  );
  assert.equal(
    validateDeckDraft({
      title: "Мой набор",
      description: "",
      cards: [],
    }),
    "Добавь хотя бы одну карточку.",
  );
  assert.equal(
    validateDeckDraft({
      title: "Мой набор",
      description: "Свои слова",
      cards: [{ term: "apple", definition: "яблоко" }],
    }),
    null,
  );
});

test("own deck is saved under the cards key and can be deleted with its progress", () => {
  const memory = installMemoryStorage();
  memory.store.set(
    LEARN_E_STORAGE_KEY,
    JSON.stringify({ onboardingDone: true, surveyDone: true }),
  );

  const deckId = createOwnDeck({
    title: "Слова с полки",
    description: "Свой короткий набор",
    cards: [
      { term: "shelf", definition: "полка" },
      { term: "label", definition: "этикетка" },
    ],
  });
  assert.equal(typeof deckId, "string");
  assert.equal(memory.store.has(LEARN_E_CARDS_STORAGE_KEY), true);

  const created = findDeck(loadLearnECardsState(), deckId!);
  assert.equal(created?.title, "Слова с полки");
  assert.equal(created?.origin, "own");

  assert.equal(markCardKnown(deckId!, created!.cards[0].id), true);
  assert.equal(setDeckIndex(deckId!, 1), true);
  assert.equal(
    recordCardCheck(deckId!, created!.cards[1].id, "этикетка", true),
    true,
  );
  assert.equal(markCardKnown("ready-kitchen-morning", "ready-kitchen-morning-1"), true);

  const beforeDelete = loadLearnECardsState();
  assert.equal(learnedCount(created!, beforeDelete.progress[deckId!]), 2);
  assert.equal(
    beforeDelete.progress["ready-kitchen-morning"].knownIds.includes(
      "ready-kitchen-morning-1",
    ),
    true,
  );

  assert.equal(deleteOwnDeck(deckId!), true);
  const afterDelete = loadLearnECardsState();
  assert.equal(findDeck(afterDelete, deckId!), undefined);
  assert.equal(afterDelete.progress[deckId!], undefined);
  assert.equal(
    afterDelete.progress["ready-kitchen-morning"].knownIds.includes(
      "ready-kitchen-morning-1",
    ),
    true,
  );
  assert.equal(
    memory.store.get(LEARN_E_STORAGE_KEY),
    JSON.stringify({ onboardingDone: true, surveyDone: true }),
  );
});

test("ready decks cannot be deleted", () => {
  installMemoryStorage();
  assert.equal(deleteOwnDeck("ready-kitchen-morning"), false);
  assert.equal(findDeck(loadLearnECardsState(), "ready-kitchen-morning")?.origin, "ready");
});

test("reset clears only the chosen deck progress", () => {
  installMemoryStorage();
  markCardKnown("ready-kitchen-morning", "ready-kitchen-morning-1");
  markCardKnown("ready-travel-bag", "ready-travel-bag-1");
  assert.equal(resetDeckProgress("ready-kitchen-morning"), true);
  const state = loadLearnECardsState();
  assert.deepEqual(state.progress["ready-kitchen-morning"].knownIds, []);
  assert.equal(state.progress["ready-kitchen-morning"].index, 0);
  assert.equal(
    state.progress["ready-travel-bag"].knownIds.includes("ready-travel-bag-1"),
    true,
  );
});

test("continue opens the first unlearned card", () => {
  installMemoryStorage();
  markCardKnown("ready-kitchen-morning", "ready-kitchen-morning-1");
  setDeckIndex("ready-kitchen-morning", 4);
  assert.equal(continueDeckIndex("ready-kitchen-morning"), 1);
});

test("failed save does not pretend progress was written", () => {
  const memory = installMemoryStorage();
  assert.equal(saveLearnECardsState(emptyCardsState()), true);
  memory.failWrites = true;
  resetLearnECardsClientForTests();
  const saved = markCardKnown(
    "ready-kitchen-morning",
    "ready-kitchen-morning-1",
  );
  assert.equal(saved, false);
  const snapshot = getLearnECardsSnapshot();
  assert.equal(snapshot.saveFailed, true);
  assert.equal(
    snapshot.state.progress["ready-kitchen-morning"]?.knownIds.includes(
      "ready-kitchen-morning-1",
    ) ?? false,
    false,
  );
  assert.equal(
    loadLearnECardsState().progress["ready-kitchen-morning"]?.knownIds.includes(
      "ready-kitchen-morning-1",
    ) ?? false,
    false,
  );
});
