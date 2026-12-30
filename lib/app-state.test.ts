import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addWordToState,
  commitSessionAnswer,
  getProgressStats,
  hydrateState,
  introduceCurrentNewWord,
  isQuotaClosed,
} from "./app-state";
import { getStarterWords } from "./dictionary";
import { addCalendarDays } from "./schedule";
import { emptyState } from "./storage";
import type { AppState } from "./types";

const TODAY = "2026-12-30";

function readyState(): AppState {
  return hydrateState(emptyState(), TODAY);
}

describe("hydrateState", () => {
  it("seeds starter words and starts today's session from the schedule", () => {
    const state = readyState();

    assert.equal(state.words.length, 50);
    assert.equal(state.cards.length, 50);
    assert.equal(state.session?.date, TODAY);
    assert.equal(state.session?.queue.length, 10);
    assert.equal(state.session?.completed, false);
    assert.equal(isQuotaClosed(state, TODAY), false);
    assert.deepEqual(
      state.session?.queue,
      getStarterWords()
        .slice(0, 10)
        .map((word) => word.id),
    );
  });

  it("keeps the same unfinished daily session on reload", () => {
    const started = readyState();
    const introduced = introduceCurrentNewWord(started, TODAY);
    const reloaded = hydrateState(introduced, TODAY);

    assert.deepEqual(reloaded.session, introduced.session);
    assert.equal(reloaded.cards.find((card) => card.wordId === "starter-apple")?.state, "learning");
  });

  it("opens a new session on the next calendar day", () => {
    let state = readyState();

    while (state.session && !state.session.completed) {
      const wordId = state.session.queue[0];
      const card = state.cards.find((item) => item.wordId === wordId);
      if (card?.state === "new") {
        state = introduceCurrentNewWord(state, TODAY);
        continue;
      }
      state = commitSessionAnswer(state, true, TODAY);
    }

    const nextDay = hydrateState(state, "2026-12-31");
    assert.equal(nextDay.session?.date, "2026-12-31");
    assert.equal(nextDay.session?.completed, false);
    assert.ok((nextDay.session?.queue.length ?? 0) > 0);
    assert.equal(nextDay.session?.queue.includes("starter-apple"), true);
    assert.equal(
      nextDay.cards.find((card) => card.wordId === "starter-apple")?.dueDate,
      "2026-12-31",
    );
    assert.equal(nextDay.session?.queue.includes("starter-child"), true);
  });
});

describe("session answers", () => {
  it("shows a new word with translation before asking it", () => {
    const started = readyState();
    const firstId = started.session?.queue[0];
    assert.equal(firstId, "starter-apple");
    assert.equal(
      started.cards.find((card) => card.wordId === firstId)?.state,
      "new",
    );

    const introduced = introduceCurrentNewWord(started, TODAY);
    assert.equal(introduced.session?.queue.at(-1), "starter-apple");
    assert.equal(introduced.session?.queue[0], "starter-book");
    assert.equal(
      introduced.cards.find((card) => card.wordId === "starter-apple")?.state,
      "learning",
    );
  });

  it("returns a wrong word to the end of the same session", () => {
    let state = readyState();
    state = introduceCurrentNewWord(state, TODAY);
    while (state.cards.find((card) => card.wordId === state.session?.queue[0])?.state === "new") {
      state = introduceCurrentNewWord(state, TODAY);
    }

    const current = state.session?.queue[0];
    assert.ok(current);
    const afterWrong = commitSessionAnswer(state, false, TODAY);

    assert.equal(afterWrong.session?.queue.at(-1), current);
    assert.equal(afterWrong.session?.done.includes(current ?? ""), false);
    assert.equal(
      afterWrong.cards.find((card) => card.wordId === current)?.lastResult,
      "incorrect",
    );
    assert.equal(getProgressStats(afterWrong, TODAY).debt, state.session?.queue.length);
  });

  it("removes a correctly answered word from today's debt", () => {
    let state = readyState();
    while (state.cards.find((card) => card.wordId === state.session?.queue[0])?.state === "new") {
      state = introduceCurrentNewWord(state, TODAY);
    }

    const current = state.session?.queue[0];
    const debtBefore = getProgressStats(state, TODAY).debt;
    const afterCorrect = commitSessionAnswer(state, true, TODAY);
    const stats = getProgressStats(afterCorrect, TODAY);

    assert.equal(afterCorrect.session?.queue.includes(current ?? ""), false);
    assert.equal(afterCorrect.session?.done.includes(current ?? ""), true);
    assert.equal(stats.debt, debtBefore - 1);
    assert.equal(stats.correctToday, 1);
    assert.equal(
      afterCorrect.cards.find((card) => card.wordId === current)?.dueDate,
      "2026-12-31",
    );
  });

  it("hint counts as a schedule error and returns the word later in the session", () => {
    let state = readyState();
    while (state.cards.find((card) => card.wordId === state.session?.queue[0])?.state === "new") {
      state = introduceCurrentNewWord(state, TODAY);
    }

    const current = state.session?.queue[0];
    assert.ok(current);
    const afterHint = commitSessionAnswer(state, true, TODAY, true);

    assert.equal(afterHint.session?.queue.at(-1), current);
    assert.equal(afterHint.session?.done.includes(current ?? ""), false);
    assert.equal(
      afterHint.cards.find((card) => card.wordId === current)?.lastResult,
      "incorrect",
    );
    assert.equal(
      afterHint.cards.find((card) => card.wordId === current)?.step,
      0,
    );
    assert.equal(
      afterHint.cards.find((card) => card.wordId === current)?.dueDate,
      TODAY,
    );
  });

  it("closes the quota after every queued word is answered correctly", () => {
    let state = readyState();

    while (state.session && !state.session.completed) {
      const wordId = state.session.queue[0];
      const card = state.cards.find((item) => item.wordId === wordId);
      if (card?.state === "new") {
        state = introduceCurrentNewWord(state, TODAY);
        continue;
      }
      state = commitSessionAnswer(state, true, TODAY);
    }

    const stats = getProgressStats(state, TODAY);
    assert.equal(state.session?.completed, true);
    assert.equal(isQuotaClosed(state, TODAY), true);
    assert.equal(stats.quotaClosed, true);
    assert.equal(stats.correctToday, 10);
    assert.equal(stats.debt, 0);
    assert.equal(stats.learningCount, 10);
    assert.equal(stats.newCount, 40);
    assert.equal(stats.reviewCount, 0);
  });
});

describe("addWordToState", () => {
  it("adds a dictionary word together with a new card", () => {
    const started = readyState();
    const result = addWordToState(started, "river", "река", TODAY);

    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.state.words.length, 51);
      assert.equal(
        result.state.cards.some((card) => card.wordId === result.word.id),
        true,
      );
    }
  });

  it("puts an added word into a later daily session", () => {
    let state = readyState();

    while (state.session && !state.session.completed) {
      const wordId = state.session.queue[0];
      const card = state.cards.find((item) => item.wordId === wordId);
      if (card?.state === "new") {
        state = introduceCurrentNewWord(state, TODAY);
        continue;
      }
      state = commitSessionAnswer(state, true, TODAY);
    }

    const added = addWordToState(state, "river", "река", TODAY);
    assert.equal(added.ok, true);
    if (!added.ok) {
      return;
    }

    state = added.state;
    assert.equal(
      state.words.some((word) => word.english === "river"),
      true,
    );
    assert.equal(state.session?.queue.includes(added.word.id), false);

    let day = TODAY;
    let appeared = false;
    for (let step = 0; step < 10; step += 1) {
      day = addCalendarDays(day, 1);
      state = hydrateState(state, day);
      if (state.session?.queue.includes(added.word.id)) {
        appeared = true;
        break;
      }

      while (state.session && !state.session.completed) {
        const wordId = state.session.queue[0];
        const card = state.cards.find((item) => item.wordId === wordId);
        if (card?.state === "new") {
          state = introduceCurrentNewWord(state, day);
          continue;
        }
        state = commitSessionAnswer(state, true, day);
      }
    }

    assert.equal(appeared, true);
  });
});
