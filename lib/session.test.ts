import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  checkAnswer,
  firstLetterHint,
  formatCorrectAnswer,
} from "./check-answer";
import {
  applySessionAnswer,
  createSessionQueue,
  currentWordId,
  isSessionComplete,
} from "./session-queue";

describe("checkAnswer", () => {
  it("ignores case and edge spaces", () => {
    assert.equal(checkAnswer("  ЯБЛОКО  ", ["яблоко"]), true);
    assert.equal(checkAnswer("яблоко", ["  Яблоко "]), true);
  });

  it("accepts any allowed translation", () => {
    assert.equal(checkAnswer("книга", ["книга", "книжка"]), true);
    assert.equal(checkAnswer("книжка", ["книга", "книжка"]), true);
    assert.equal(checkAnswer("тетрадь", ["книга", "книжка"]), false);
  });

  it("rejects empty and wrong answers", () => {
    assert.equal(checkAnswer("   ", ["яблоко"]), false);
    assert.equal(checkAnswer("груша", ["яблоко"]), false);
  });

  it("shows every allowed translation", () => {
    assert.equal(formatCorrectAnswer(["книга", "книжка"]), "книга, книжка");
  });

  it("hint shows the first letter of the first translation", () => {
    assert.equal(firstLetterHint(["яблоко"]), "я");
    assert.equal(firstLetterHint(["книга", "книжка"]), "к");
  });
});

describe("session queue", () => {
  it("closes a correct card in the current session", () => {
    const start = createSessionQueue(["apple", "book", "water"]);
    const next = applySessionAnswer(start, true);

    assert.equal(currentWordId(next), "book");
    assert.deepEqual(next.done, ["apple"]);
    assert.equal(next.queue.includes("apple"), false);
  });

  it("returns a wrong word to the end of the queue", () => {
    const start = createSessionQueue(["apple", "book", "water"]);
    const afterWrong = applySessionAnswer(start, false);

    assert.deepEqual(afterWrong.queue, ["book", "water", "apple"]);
    assert.deepEqual(afterWrong.done, []);
    assert.equal(currentWordId(afterWrong), "book");
  });

  it("shows the wrong word later in the same session", () => {
    let session = createSessionQueue(["apple", "book", "water"]);
    session = applySessionAnswer(session, false);
    session = applySessionAnswer(session, true);
    session = applySessionAnswer(session, true);

    assert.equal(currentWordId(session), "apple");
    assert.equal(isSessionComplete(session), false);

    session = applySessionAnswer(session, true);
    assert.equal(isSessionComplete(session), true);
    assert.deepEqual(session.done, ["book", "water", "apple"]);
  });
});
