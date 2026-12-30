import assert from "node:assert/strict";
import { test } from "node:test";
import { requiredPath } from "./learn-e-gate";
import { emptyLearnEState } from "./learn-e-storage";
import type { LearnEState } from "./learn-e-types";

function withProgress(partial: Partial<LearnEState>): LearnEState {
  return { ...emptyLearnEState(), ...partial };
}

test("first visit is sent to onboarding from any other path", () => {
  const state = emptyLearnEState();
  assert.equal(requiredPath(state, "/"), "/onboarding");
  assert.equal(requiredPath(state, "/home"), "/onboarding");
  assert.equal(requiredPath(state, "/survey"), "/onboarding");
  assert.equal(requiredPath(state, "/onboarding"), null);
});

test("survey cannot be skipped after onboarding", () => {
  const state = withProgress({ onboardingDone: true });
  assert.equal(requiredPath(state, "/home"), "/survey");
  assert.equal(requiredPath(state, "/courses"), "/survey");
  assert.equal(requiredPath(state, "/cards"), "/survey");
  assert.equal(requiredPath(state, "/survey"), null);
  assert.equal(requiredPath(state, "/signin"), null);
  assert.equal(requiredPath(state, "/signup"), null);
  assert.equal(requiredPath(state, "/onboarding"), "/signin");
});

test("completed survey opens free navigation", () => {
  const state = withProgress({
    onboardingDone: true,
    surveyDone: true,
    survey: {
      level: "middle",
      goal: "work",
      minutes: 15,
      topics: ["work"],
    },
  });
  assert.equal(requiredPath(state, "/home"), null);
  assert.equal(requiredPath(state, "/profile"), null);
  assert.equal(requiredPath(state, "/"), "/home");
  assert.equal(requiredPath(state, "/survey"), "/home");
});
