import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addCalendarDays,
  applyAnswer,
  buildTodayQueue,
  createNewCard,
  todayInMinsk,
} from "./schedule";
import type { Card, Settings, Word } from "./types";

const TODAY = "2026-12-30";
const SETTINGS: Settings = { newWordsPerDay: 10 };

function word(id: string): Word {
  return { id, english: id, translations: [id] };
}

function card(partial: Partial<Card> & Pick<Card, "wordId">): Card {
  return {
    state: "learning",
    step: 0,
    dueDate: TODAY,
    lastResult: null,
    ...partial,
  };
}

describe("schedule", () => {
  it("верный ответ без подсказки двигает слово на следующий шаг", () => {
    const start = card({
      wordId: "apple",
      state: "learning",
      step: 0,
      dueDate: TODAY,
    });

    const afterFirst = applyAnswer(
      start,
      { correct: true, usedHint: false },
      TODAY,
    );
    assert.equal(afterFirst.lastResult, "correct");
    assert.equal(afterFirst.state, "learning");
    assert.equal(afterFirst.step, 1);
    assert.equal(afterFirst.dueDate, addCalendarDays(TODAY, 1));

    const afterSecond = applyAnswer(
      afterFirst,
      { correct: true, usedHint: false },
      afterFirst.dueDate,
    );
    assert.equal(afterSecond.step, 2);
    assert.equal(afterSecond.state, "review");
    assert.equal(afterSecond.dueDate, addCalendarDays(afterFirst.dueDate, 3));

    const afterThird = applyAnswer(
      afterSecond,
      { correct: true, usedHint: false },
      afterSecond.dueDate,
    );
    assert.equal(afterThird.step, 3);
    assert.equal(afterThird.dueDate, addCalendarDays(afterSecond.dueDate, 7));

    const afterFourth = applyAnswer(
      afterThird,
      { correct: true, usedHint: false },
      afterThird.dueDate,
    );
    assert.equal(afterFourth.step, 4);
    assert.equal(afterFourth.state, "review");
    assert.equal(afterFourth.dueDate, addCalendarDays(afterThird.dueDate, 14));
  });

  it("неверный ответ возвращает слово на сегодня и сбрасывает шаг", () => {
    const start = card({
      wordId: "apple",
      state: "review",
      step: 3,
      dueDate: TODAY,
      lastResult: "correct",
    });

    const next = applyAnswer(
      start,
      { correct: false, usedHint: false },
      TODAY,
    );

    assert.equal(next.lastResult, "incorrect");
    assert.equal(next.state, "learning");
    assert.equal(next.step, 0);
    assert.equal(next.dueDate, TODAY);
  });

  it("подсказка считается неверным ответом для расписания", () => {
    const start = card({
      wordId: "apple",
      state: "learning",
      step: 1,
      dueDate: TODAY,
      lastResult: "correct",
    });

    const next = applyAnswer(
      start,
      { correct: true, usedHint: true },
      TODAY,
    );

    assert.equal(next.lastResult, "incorrect");
    assert.equal(next.state, "learning");
    assert.equal(next.step, 0);
    assert.equal(next.dueDate, TODAY);
  });

  it("слово, чей срок ещё не наступил, не попадает в сегодняшнюю очередь", () => {
    const words = [word("due-today"), word("due-later"), word("fresh")];
    const cards: Card[] = [
      card({
        wordId: "due-today",
        state: "review",
        step: 2,
        dueDate: TODAY,
      }),
      card({
        wordId: "due-later",
        state: "review",
        step: 2,
        dueDate: addCalendarDays(TODAY, 3),
      }),
      createNewCard("fresh", TODAY),
    ];

    const queue = buildTodayQueue(cards, words, SETTINGS, TODAY);

    assert.deepEqual(queue, ["due-today", "fresh"]);
    assert.equal(queue.includes("due-later"), false);
  });

  it("очередь собирает долг и новые слова до лимита 10", () => {
    const debtWords = [word("debt-1"), word("debt-2")];
    const newWords = Array.from({ length: 12 }, (_, index) =>
      word(`new-${index + 1}`),
    );
    const words = [...debtWords, ...newWords];
    const cards: Card[] = [
      card({ wordId: "debt-1", state: "learning", dueDate: TODAY }),
      card({
        wordId: "debt-2",
        state: "review",
        step: 2,
        dueDate: addCalendarDays(TODAY, -1),
      }),
      ...newWords.map((item) => createNewCard(item.id, TODAY)),
    ];

    const queue = buildTodayQueue(cards, words, SETTINGS, TODAY);

    assert.deepEqual(queue.slice(0, 2), ["debt-1", "debt-2"]);
    assert.equal(queue.length, 12);
    assert.deepEqual(
      queue.slice(2),
      newWords.slice(0, 10).map((item) => item.id),
    );
  });

  it("новый календарный день считается в Europe/Minsk", () => {
    const beforeMidnight = new Date("2026-12-30T20:59:59.000Z");
    const afterMidnight = new Date("2026-12-30T21:00:00.000Z");

    assert.equal(todayInMinsk(beforeMidnight), "2026-12-30");
    assert.equal(todayInMinsk(afterMidnight), "2026-12-31");
  });
});
