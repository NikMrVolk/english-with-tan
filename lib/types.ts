export type Word = {
  id: string;
  english: string;
  translations: string[];
};

export type CardState = "new" | "learning" | "review";

export type Card = {
  wordId: string;
  state: CardState;
  step: number;
  dueDate: string;
  lastResult: "correct" | "incorrect" | null;
};

export type DaySession = {
  date: string;
  queue: string[];
  done: string[];
  completed: boolean;
};

export type Settings = {
  newWordsPerDay: number;
};

export type AppState = {
  words: Word[];
  cards: Card[];
  session: DaySession | null;
  settings: Settings;
};
