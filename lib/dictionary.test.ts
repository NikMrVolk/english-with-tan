import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  STARTER_WORD_COUNT,
  addWord,
  ensureStarterWords,
  getStarterWords,
} from "./dictionary";

describe("starter words", () => {
  it("contains exactly 50 unique starter words", () => {
    const words = getStarterWords();
    const englishKeys = new Set(words.map((word) => word.english.toLowerCase()));

    assert.equal(words.length, STARTER_WORD_COUNT);
    assert.equal(englishKeys.size, STARTER_WORD_COUNT);
    assert.ok(words.every((word) => word.english.trim().length > 0));
    assert.ok(words.every((word) => word.translations.length > 0));
  });
});

describe("addWord", () => {
  const starter = getStarterWords();

  it("does not save an empty english word", () => {
    const result = addWord(starter, "   ", "кот");

    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.reason, "empty-english");
    }
    assert.equal(result.words.length, starter.length);
  });

  it("does not save an empty translation", () => {
    const result = addWord(starter, "kitten", "  , ; ");

    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.reason, "empty-translation");
    }
    assert.equal(result.words.length, starter.length);
  });

  it("does not create a second card for a duplicate english word", () => {
    const result = addWord(starter, "Apple", "яблочко");

    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.reason, "duplicate");
    }
    assert.equal(result.words.length, starter.length);
    assert.equal(
      result.words.filter((word) => word.english.toLowerCase() === "apple").length,
      1,
    );
  });

  it("adds a new word that is visible in the list", () => {
    const result = addWord(starter, "  river  ", "река, поток");

    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.word.english, "river");
      assert.deepEqual(result.word.translations, ["река", "поток"]);
      assert.equal(result.words.length, starter.length + 1);
      assert.ok(result.words.some((word) => word.english === "river"));
    }
  });
});

describe("ensureStarterWords", () => {
  it("seeds the starter set when the dictionary is empty", () => {
    const words = ensureStarterWords([]);
    assert.equal(words.length, STARTER_WORD_COUNT);
  });

  it("keeps existing words instead of reseeding", () => {
    const existing = [
      { id: "custom-1", english: "river", translations: ["река"] },
    ];
    const words = ensureStarterWords(existing);
    assert.deepEqual(words, existing);
  });
});
