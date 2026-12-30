import starterWords from "../data/starter-words.json";
import { createNewCard, todayInMinsk } from "./schedule";
import { loadState, saveState } from "./storage";
import type { Word } from "./types";

export type AddWordFailureReason =
  | "empty-english"
  | "empty-translation"
  | "duplicate";

export type AddWordResult =
  | { ok: true; word: Word; words: Word[] }
  | { ok: false; reason: AddWordFailureReason; words: Word[] };

export const STARTER_WORD_COUNT = 50;

const EMPTY_WORDS: Word[] = [];
const listeners = new Set<() => void>();
let cachedWords: Word[] | null = null;

export function getStarterWords(): Word[] {
  return starterWords.map((word) => ({
    id: word.id,
    english: word.english,
    translations: [...word.translations],
  }));
}

export function normalizeEnglish(value: string): string {
  return value.trim();
}

export function parseTranslations(value: string): string[] {
  return value
    .split(/[,;]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

export function englishKey(value: string): string {
  return normalizeEnglish(value).toLowerCase();
}

export function findDuplicate(words: Word[], english: string): Word | undefined {
  const key = englishKey(english);
  if (!key) {
    return undefined;
  }

  return words.find((word) => englishKey(word.english) === key);
}

export function addWord(
  words: Word[],
  english: string,
  translationsInput: string | string[],
): AddWordResult {
  const normalizedEnglish = normalizeEnglish(english);
  const translations = Array.isArray(translationsInput)
    ? translationsInput.map((part) => part.trim()).filter((part) => part.length > 0)
    : parseTranslations(translationsInput);

  if (!normalizedEnglish) {
    return { ok: false, reason: "empty-english", words };
  }

  if (translations.length === 0) {
    return { ok: false, reason: "empty-translation", words };
  }

  if (findDuplicate(words, normalizedEnglish)) {
    return { ok: false, reason: "duplicate", words };
  }

  const word: Word = {
    id: createWordId(),
    english: normalizedEnglish,
    translations,
  };

  return { ok: true, word, words: [...words, word] };
}

export function ensureStarterWords(words: Word[]): Word[] {
  if (words.length > 0) {
    return words;
  }

  return getStarterWords();
}

export function loadDictionaryWords(): Word[] {
  const state = loadState();
  const words = ensureStarterWords(state.words);

  if (state.words.length === 0 && words.length > 0) {
    const today = todayInMinsk();
    const cards = [...state.cards];
    const known = new Set(cards.map((card) => card.wordId));
    for (const word of words) {
      if (!known.has(word.id)) {
        cards.push(createNewCard(word.id, today));
      }
    }
    saveState({ ...state, words, cards });
  }

  return words;
}

export function saveDictionaryWords(words: Word[]): void {
  const state = loadState();
  const today = todayInMinsk();
  const cards = [...state.cards];
  const known = new Set(cards.map((card) => card.wordId));

  for (const word of words) {
    if (!known.has(word.id)) {
      cards.push(createNewCard(word.id, today));
    }
  }

  saveState({ ...state, words, cards });
  publishDictionary(words);
}

export function subscribeDictionary(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getDictionarySnapshot(): Word[] {
  if (typeof window === "undefined") {
    return EMPTY_WORDS;
  }

  if (cachedWords === null) {
    cachedWords = loadDictionaryWords();
  }

  return cachedWords;
}

export function getServerDictionarySnapshot(): Word[] {
  return EMPTY_WORDS;
}

export function addWordToDictionary(
  english: string,
  translationsInput: string,
): AddWordResult {
  const current = getDictionarySnapshot();
  const result = addWord(current, english, translationsInput);

  if (result.ok) {
    saveDictionaryWords(result.words);
  }

  return result;
}

function publishDictionary(words: Word[]): void {
  cachedWords = words;
  listeners.forEach((listener) => listener());
}

function createWordId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `word-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
