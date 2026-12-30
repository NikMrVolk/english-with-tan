import type { Word } from "./types";

// Волна 1, агент B: отдельный набор, чтобы сессию можно было запустить без словаря.
export const SESSION_DEMO_WORDS: Word[] = [
  {
    id: "demo-apple",
    english: "apple",
    translations: ["яблоко"],
  },
  {
    id: "demo-book",
    english: "book",
    translations: ["книга", "книжка"],
  },
  {
    id: "demo-water",
    english: "water",
    translations: ["вода"],
  },
];
