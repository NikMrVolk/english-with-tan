import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readTodayOverride } from "./today";

describe("today override", () => {
  it("reads a calendar day from the query string", () => {
    assert.equal(readTodayOverride("?today=2026-12-31"), "2026-12-31");
    assert.equal(readTodayOverride("?today=tomorrow"), null);
    assert.equal(readTodayOverride(""), null);
  });
});
