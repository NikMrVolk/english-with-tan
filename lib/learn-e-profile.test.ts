import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyCardsState } from "./learn-e-cards";
import { emptyLessonProgress } from "./learn-e-lessons-storage";
import type { LessonsState } from "./learn-e-lessons-types";
import {
  LEARN_E_PROFILE_STORAGE_KEY,
  buildLearnEProfile,
  getLearnEProfileSnapshot,
  loadProfileState,
  markStudyDay,
  minskCalendarDate,
  parseProfileState,
  profileLevel,
  profilePoints,
  resetLearnEProfileClientForTests,
  emptyProfileState,
  saveProfileState,
  studyStreakDays,
} from "./learn-e-profile";

type MemoryStorage = {
  store: Map<string, string>;
  failWrites: boolean;
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

function installMemoryStorage(): MemoryStorage {
  const memory: MemoryStorage = {
    store: new Map<string, string>(),
    failWrites: false,
    getItem(key: string) {
      return memory.store.has(key) ? memory.store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      if (memory.failWrites) {
        throw new Error("quota");
      }
      memory.store.set(key, value);
    },
    removeItem(key: string) {
      memory.store.delete(key);
    },
  };

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage: memory },
  });
  resetLearnEProfileClientForTests();
  return memory;
}

function lessonsWith(partial: Partial<LessonsState["progress"][string]>): LessonsState {
  return {
    progress: {
      "desk-talk:desk-order": {
        ...emptyLessonProgress("desk-talk", "desk-order"),
        ...partial,
      },
    },
  };
}

test("points count correct lesson answers and learned cards", () => {
  const lessons = lessonsWith({ correctCount: 4 });
  const cards = {
    ...emptyCardsState(),
    progress: {
      "ready-kitchen-morning": {
        knownIds: ["ready-kitchen-morning-1", "ready-kitchen-morning-2"],
        index: 0,
        lastCheck: {
          cardId: "ready-kitchen-morning-2",
          choice: "сковорода",
          correct: true,
        },
      },
    },
  };
  assert.equal(profilePoints(lessons, cards), 6);
});

test("streak uses Europe/Minsk calendar days and does not invent past days", () => {
  assert.equal(studyStreakDays([], "2026-12-31"), 0);
  assert.equal(studyStreakDays(["2026-12-31"], "2026-12-31"), 1);
  assert.equal(
    studyStreakDays(["2026-12-29", "2026-12-30", "2026-12-31"], "2026-12-31"),
    3,
  );
  assert.equal(studyStreakDays(["2026-12-30"], "2026-12-31"), 1);
  assert.equal(studyStreakDays(["2026-12-28"], "2026-12-31"), 0);
  assert.equal(
    minskCalendarDate(new Date("2026-12-31T21:30:00.000Z")),
    "2027-01-01",
  );
});

test("markStudyDay stores only the given day", () => {
  const memory = installMemoryStorage();
  assert.equal(markStudyDay("2026-12-31"), true);
  assert.equal(markStudyDay("2026-12-31"), true);
  assert.deepEqual(loadProfileState().studyDays, ["2026-12-31"]);
  assert.equal(memory.store.has(LEARN_E_PROFILE_STORAGE_KEY), true);
  assert.equal(markStudyDay("31-12-2026"), false);
  assert.deepEqual(loadProfileState().studyDays, ["2026-12-31"]);
});

test("level labels are Russian and follow point thresholds", () => {
  assert.equal(profileLevel(0).label, "Новичок");
  assert.equal(profileLevel(10).label, "Ученик");
  assert.equal(profileLevel(30).label, "Практик");
  assert.equal(profileLevel(60).label, "Уверенный");
});

test("radar keeps voice at zero when voice was never used", () => {
  const view = buildLearnEProfile({
    lessons: lessonsWith({
      attempts: [
        { taskId: "desk-order-type", correct: true, given: "Можно чай, пожалуйста?" },
        { taskId: "desk-order-assemble", correct: false, given: "tea" },
      ],
      correctCount: 1,
    }),
    cards: emptyCardsState(),
    studyDays: [],
    today: "2026-12-31",
  });

  const voice = view.radar.find((axis) => axis.id === "voice");
  const translation = view.radar.find((axis) => axis.id === "translation");
  const assemble = view.radar.find((axis) => axis.id === "assemble");
  assert.equal(voice?.value, 0);
  assert.equal(voice?.label, "Голос");
  assert.equal(translation?.value, 100);
  assert.equal(assemble?.value, 0);
  assert.equal(view.radar.find((axis) => axis.id === "cards")?.label, "Словарь");
});

test("achievements come only from saved progress", () => {
  const empty = buildLearnEProfile({
    lessons: { progress: {} },
    cards: emptyCardsState(),
    studyDays: [],
    today: "2026-12-31",
  });
  assert.equal(empty.achievements.every((item) => item.earned === false), true);

  const earned = buildLearnEProfile({
    lessons: lessonsWith({ completed: true, correctCount: 8 }),
    cards: {
      ownDecks: [
        {
          id: "own-1",
          title: "Свои слова",
          description: "",
          origin: "own",
          cards: [{ id: "own-1-1", term: "shelf", definition: "полка" }],
        },
      ],
      progress: {
        "own-1": {
          knownIds: ["own-1-1"],
          index: 0,
          lastCheck: null,
        },
        "ready-kitchen-morning": {
          knownIds: ["ready-kitchen-morning-1"],
          index: 0,
          lastCheck: null,
        },
      },
    },
    studyDays: ["2026-12-29", "2026-12-30", "2026-12-31"],
    today: "2026-12-31",
  });

  assert.equal(earned.points, 10);
  assert.equal(earned.streakDays, 3);
  assert.equal(
    earned.achievements.find((item) => item.id === "first-lesson")?.earned,
    true,
  );
  assert.equal(
    earned.achievements.find((item) => item.id === "first-own-deck")?.earned,
    true,
  );
  assert.equal(
    earned.achievements.find((item) => item.id === "streak-3")?.earned,
    true,
  );
  assert.equal(
    earned.achievements.find((item) => item.id === "ten-correct")?.earned,
    true,
  );
  assert.equal(
    earned.achievements.find((item) => item.id === "first-lesson")?.title,
    "Первый урок",
  );
});

test("broken profile storage does not crash", () => {
  assert.deepEqual(parseProfileState("broken").studyDays, []);
  assert.deepEqual(parseProfileState(JSON.stringify({ studyDays: "nope" })).studyDays, []);
  assert.deepEqual(
    parseProfileState(JSON.stringify({ studyDays: ["2026-12-31", "bad", 3] })).studyDays,
    ["2026-12-31"],
  );
});

test("failed profile save does not pretend the day was written", () => {
  const memory = installMemoryStorage();
  assert.equal(saveProfileState(emptyProfileState()), true);
  memory.failWrites = true;
  resetLearnEProfileClientForTests();
  assert.equal(markStudyDay("2026-12-31"), false);
  const snapshot = getLearnEProfileSnapshot();
  assert.equal(snapshot.saveFailed, true);
  assert.deepEqual(snapshot.state.studyDays, []);
  assert.deepEqual(loadProfileState().studyDays, []);
});
