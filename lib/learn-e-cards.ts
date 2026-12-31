import type {
  LearnECard,
  LearnECardDraft,
  LearnECardsState,
  LearnEDeck,
  LearnEDeckDraft,
  LearnEDeckProgress,
} from "./learn-e-cards-types";

export const READY_DECKS: LearnEDeck[] = [
  {
    id: "ready-kitchen-morning",
    title: "Утро на кухне",
    description: "Посуда, продукты и короткие действия у плиты.",
    origin: "ready",
    cards: [
      { id: "ready-kitchen-morning-1", term: "kettle", definition: "чайник" },
      { id: "ready-kitchen-morning-2", term: "skillet", definition: "сковорода" },
      { id: "ready-kitchen-morning-3", term: "leftovers", definition: "остатки еды" },
      { id: "ready-kitchen-morning-4", term: "simmer", definition: "томить на слабом огне" },
      { id: "ready-kitchen-morning-5", term: "cupboard", definition: "кухонный шкаф" },
      { id: "ready-kitchen-morning-6", term: "rinse", definition: "сполоснуть" },
    ],
  },
  {
    id: "ready-travel-bag",
    title: "Сумка в дорогу",
    description: "Вещи, билеты и слова на вокзале.",
    origin: "ready",
    cards: [
      { id: "ready-travel-bag-1", term: "charger", definition: "зарядка" },
      { id: "ready-travel-bag-2", term: "aisle", definition: "проход" },
      { id: "ready-travel-bag-3", term: "layover", definition: "пересадка" },
      { id: "ready-travel-bag-4", term: "receipt", definition: "чек" },
      { id: "ready-travel-bag-5", term: "timetable", definition: "расписание" },
      { id: "ready-travel-bag-6", term: "platform", definition: "платформа" },
    ],
  },
  {
    id: "ready-short-call",
    title: "Короткий созвон",
    description: "Рабочие слова для короткой встречи по связи.",
    origin: "ready",
    cards: [
      { id: "ready-short-call-1", term: "agenda", definition: "повестка" },
      { id: "ready-short-call-2", term: "mute", definition: "выключить микрофон" },
      { id: "ready-short-call-3", term: "follow-up", definition: "следующий шаг" },
      { id: "ready-short-call-4", term: "deadline", definition: "срок сдачи" },
      { id: "ready-short-call-5", term: "recap", definition: "краткий итог" },
      { id: "ready-short-call-6", term: "slot", definition: "свободное окно" },
    ],
  },
  {
    id: "ready-shop-shelf",
    title: "Полка в магазине",
    description: "Отделы, касса и покупки на каждый день.",
    origin: "ready",
    cards: [
      { id: "ready-shop-shelf-1", term: "dairy", definition: "молочный отдел" },
      { id: "ready-shop-shelf-2", term: "checkout", definition: "касса" },
      { id: "ready-shop-shelf-3", term: "basket", definition: "корзина" },
      { id: "ready-shop-shelf-4", term: "discount", definition: "скидка" },
      { id: "ready-shop-shelf-5", term: "cashier", definition: "кассир" },
      { id: "ready-shop-shelf-6", term: "carrier bag", definition: "пакет" },
    ],
  },
  {
    id: "ready-evening-walk",
    title: "Вечерняя прогулка",
    description: "Улица, погода и короткий маршрут после дел.",
    origin: "ready",
    cards: [
      { id: "ready-evening-walk-1", term: "pavement", definition: "тротуар" },
      { id: "ready-evening-walk-2", term: "lantern", definition: "фонарь" },
      { id: "ready-evening-walk-3", term: "shortcut", definition: "короткий путь" },
      { id: "ready-evening-walk-4", term: "drizzle", definition: "морось" },
      { id: "ready-evening-walk-5", term: "crossing", definition: "переход" },
      { id: "ready-evening-walk-6", term: "bench", definition: "скамейка" },
    ],
  },
];

export function emptyDeckProgress(): LearnEDeckProgress {
  return {
    knownIds: [],
    index: 0,
    lastCheck: null,
  };
}

export function emptyCardsState(): LearnECardsState {
  return {
    ownDecks: [],
    progress: {},
  };
}

export function listDecks(state: LearnECardsState): LearnEDeck[] {
  return [...READY_DECKS, ...state.ownDecks];
}

export function findDeck(
  state: LearnECardsState,
  id: string,
): LearnEDeck | undefined {
  return listDecks(state).find((deck) => deck.id === id);
}

export function searchDecks(
  state: LearnECardsState,
  query: string,
): LearnEDeck[] {
  const needle = query.trim().toLowerCase();
  const decks = listDecks(state);
  if (!needle) {
    return decks;
  }

  return decks.filter((deck) => {
    const haystack = `${deck.title} ${deck.description}`.toLowerCase();
    return haystack.includes(needle);
  });
}

export function deckProgress(
  state: LearnECardsState,
  deckId: string,
): LearnEDeckProgress {
  return state.progress[deckId] ?? emptyDeckProgress();
}

export function learnedCount(
  deck: LearnEDeck,
  progress: LearnEDeckProgress,
): number {
  const known = new Set(progress.knownIds);
  return deck.cards.filter((card) => known.has(card.id)).length;
}

export function clampCardIndex(deck: LearnEDeck, index: number): number {
  if (deck.cards.length === 0) {
    return 0;
  }
  if (index < 0) {
    return 0;
  }
  if (index >= deck.cards.length) {
    return deck.cards.length - 1;
  }
  return index;
}

export function firstUnlearnedIndex(
  deck: LearnEDeck,
  progress: LearnEDeckProgress,
): number {
  const known = new Set(progress.knownIds);
  const index = deck.cards.findIndex((card) => !known.has(card.id));
  return index === -1 ? 0 : index;
}

function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shuffleWithSeed<T>(items: T[], seed: string): T[] {
  const next = [...items];
  let state = hashSeed(seed) || 1;
  for (let index = next.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const swapIndex = state % (index + 1);
    const current = next[index];
    next[index] = next[swapIndex];
    next[swapIndex] = current;
  }
  return next;
}

export function quizChoices(
  deck: LearnEDeck,
  card: LearnECard,
  extraDecks: LearnEDeck[] = [],
): string[] {
  const pool = [deck, ...extraDecks]
    .flatMap((item) => item.cards)
    .map((item) => item.definition)
    .filter((definition, index, list) => list.indexOf(definition) === index)
    .filter((definition) => definition !== card.definition);

  const distractors = shuffleWithSeed(pool, `${deck.id}:${card.id}`).slice(0, 3);
  return shuffleWithSeed(
    [card.definition, ...distractors],
    `${card.id}:choices`,
  );
}

export function checkTranslation(choice: string, definition: string): boolean {
  return choice.trim().toLowerCase() === definition.trim().toLowerCase();
}

export function normalizeDraftText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function validateDeckDraft(draft: LearnEDeckDraft): string | null {
  if (!normalizeDraftText(draft.title)) {
    return "Укажи название набора.";
  }
  if (draft.cards.length === 0) {
    return "Добавь хотя бы одну карточку.";
  }
  for (const card of draft.cards) {
    if (!normalizeDraftText(card.term) || !normalizeDraftText(card.definition)) {
      return "У каждой карточки нужны термин и определение.";
    }
  }
  return null;
}

export function validateCardDraft(draft: LearnECardDraft): string | null {
  if (!normalizeDraftText(draft.term) || !normalizeDraftText(draft.definition)) {
    return "Заполни термин и определение.";
  }
  return null;
}

export function buildOwnDeck(
  draft: LearnEDeckDraft,
  deckId: string,
): LearnEDeck {
  return {
    id: deckId,
    title: normalizeDraftText(draft.title),
    description: normalizeDraftText(draft.description),
    origin: "own",
    cards: draft.cards.map((card, index) => ({
      id: `${deckId}-${index + 1}`,
      term: normalizeDraftText(card.term),
      definition: normalizeDraftText(card.definition),
    })),
  };
}

export function speakEnglishTerm(term: string): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return false;
  }

  const utterance = new SpeechSynthesisUtterance(term);
  utterance.lang = "en-US";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return true;
}

export function canDeleteDeck(deck: LearnEDeck): boolean {
  return deck.origin === "own";
}
