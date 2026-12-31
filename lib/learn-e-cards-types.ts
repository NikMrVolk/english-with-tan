export type LearnECard = {
  id: string;
  term: string;
  definition: string;
};

export type LearnEDeckOrigin = "ready" | "own";

export type LearnEDeck = {
  id: string;
  title: string;
  description: string;
  origin: LearnEDeckOrigin;
  cards: LearnECard[];
};

export type LearnEDeckProgress = {
  knownIds: string[];
  index: number;
  lastCheck: {
    cardId: string;
    choice: string;
    correct: boolean;
  } | null;
};

export type LearnECardsState = {
  ownDecks: LearnEDeck[];
  progress: Record<string, LearnEDeckProgress>;
};

export type LearnECardsSnapshot = {
  state: LearnECardsState;
  saveFailed: boolean;
};

export type LearnECardDraft = {
  term: string;
  definition: string;
};

export type LearnEDeckDraft = {
  title: string;
  description: string;
  cards: LearnECardDraft[];
};
