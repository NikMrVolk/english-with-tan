import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyLessonProgress } from "./learn-e-lessons-storage";
import type { LessonsState } from "./learn-e-lessons-types";
import {
  cardMistakeId,
  checkCardMistakeAnswer,
  checkLessonMistakeAnswer,
  collectMistakesFromLessons,
  emptyMistakesState,
  lessonMistakeId,
  listVisibleMistakes,
} from "./learn-e-mistakes";
import {
  LEARN_E_MISTAKES_STORAGE_KEY,
  getLearnEMistakesSnapshot,
  loadMistakesState,
  parseMistakesState,
  recordCardMistake,
  recordLessonMistake,
  resetLearnEMistakesClientForTests,
  resolveMistake,
  retryCardMistake,
  retryLessonMistake,
  saveMistakesState,
} from "./learn-e-mistakes-storage";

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
  resetLearnEMistakesClientForTests();
  return memory;
}

const lessonInput = {
  courseId: "desk-talk",
  lessonId: "desk-order",
  taskId: "desk-order-type",
  prompt: "Can I get a tea, please?",
  expected: "Можно мне чай, пожалуйста?",
  given: "где вокзал",
  kind: "type" as const,
};

const cardInput = {
  deckId: "ready-kitchen-morning",
  cardId: "ready-kitchen-morning-1",
  term: "kettle",
  expected: "чайник",
  given: "сковорода",
};

test("empty mistakes list is a normal state", () => {
  installMemoryStorage();
  assert.deepEqual(loadMistakesState(), emptyMistakesState());
  assert.deepEqual(parseMistakesState(null).items, []);
});

test("wrong lesson answer adds and updates a mistake", () => {
  installMemoryStorage();
  assert.equal(recordLessonMistake(lessonInput), true);
  const first = loadMistakesState();
  assert.equal(first.items.length, 1);
  assert.equal(first.items[0]?.id, lessonMistakeId("desk-talk", "desk-order", "desk-order-type"));
  assert.equal(first.items[0]?.source, "lesson");

  assert.equal(
    recordLessonMistake({ ...lessonInput, given: "можно кофе" }),
    true,
  );
  const updated = loadMistakesState();
  assert.equal(updated.items.length, 1);
  assert.equal(updated.items[0]?.given, "можно кофе");
});

test("correct lesson retry removes the mistake", () => {
  installMemoryStorage();
  recordLessonMistake(lessonInput);
  const retry = retryLessonMistake(
    lessonMistakeId("desk-talk", "desk-order", "desk-order-type"),
    "Можно чай, пожалуйста?",
  );
  assert.equal(retry.correct, true);
  assert.equal(retry.saved, true);
  assert.deepEqual(loadMistakesState().items, []);
});

test("wrong lesson retry keeps the mistake", () => {
  installMemoryStorage();
  recordLessonMistake(lessonInput);
  const retry = retryLessonMistake(
    lessonMistakeId("desk-talk", "desk-order", "desk-order-type"),
    "где выход",
  );
  assert.equal(retry.correct, false);
  assert.equal(retry.saved, true);
  assert.equal(loadMistakesState().items.length, 1);
  assert.equal(loadMistakesState().items[0]?.given, "где выход");
});

test("card check mistakes follow the same add and resolve rules", () => {
  installMemoryStorage();
  assert.equal(recordCardMistake(cardInput), true);
  assert.equal(
    loadMistakesState().items[0]?.id,
    cardMistakeId("ready-kitchen-morning", "ready-kitchen-morning-1"),
  );

  const wrong = retryCardMistake(
    cardMistakeId("ready-kitchen-morning", "ready-kitchen-morning-1"),
    "ложка",
  );
  assert.equal(wrong.correct, false);
  assert.equal(loadMistakesState().items.length, 1);

  const right = retryCardMistake(
    cardMistakeId("ready-kitchen-morning", "ready-kitchen-morning-1"),
    "чайник",
  );
  assert.equal(right.correct, true);
  assert.deepEqual(loadMistakesState().items, []);
});

test("resolveMistake removes a stored unit", () => {
  installMemoryStorage();
  recordLessonMistake(lessonInput);
  assert.equal(
    resolveMistake(lessonMistakeId("desk-talk", "desk-order", "desk-order-type")),
    true,
  );
  assert.deepEqual(loadMistakesState().items, []);
});

test("lesson retry uses existing answer checks", () => {
  const mistake = {
    source: "lesson" as const,
    id: lessonMistakeId("desk-talk", "desk-order", "desk-order-type"),
    ...lessonInput,
  };
  assert.equal(checkLessonMistakeAnswer(mistake, "можно мне чай пожалуйста"), true);
  assert.equal(checkLessonMistakeAnswer(mistake, "где вокзал"), false);

  const assemble = {
    ...mistake,
    id: lessonMistakeId("desk-talk", "desk-order", "desk-order-assemble"),
    taskId: "desk-order-assemble",
    kind: "assemble" as const,
    expected: "water",
    prompt: "Please bring a glass of water.",
  };
  assert.equal(checkLessonMistakeAnswer(assemble, "Water"), true);
  assert.equal(checkLessonMistakeAnswer(assemble, "tea"), false);
});

test("card retry uses translation check", () => {
  const mistake = {
    source: "card" as const,
    id: cardMistakeId(cardInput.deckId, cardInput.cardId),
    ...cardInput,
  };
  assert.equal(checkCardMistakeAnswer(mistake, "Чайник"), true);
  assert.equal(checkCardMistakeAnswer(mistake, "сковорода"), false);
});

test("collectMistakesFromLessons shows last wrong lesson attempts", () => {
  const progress = emptyLessonProgress("desk-talk", "desk-order");
  const lessons: LessonsState = {
    progress: {
      "desk-talk:desk-order": {
        ...progress,
        attempts: [
          { taskId: "desk-order-type", correct: false, given: "кофе" },
          { taskId: "desk-order-choice", correct: true, given: "Маленькую чашку или большую?" },
          { taskId: "desk-order-type", correct: false, given: "чай без сахара" },
        ],
      },
    },
  };

  const collected = collectMistakesFromLessons(lessons);
  assert.equal(collected.length, 1);
  assert.equal(collected[0]?.taskId, "desk-order-type");
  assert.equal(collected[0]?.given, "чай без сахара");
  assert.equal(collected[0]?.kind, "type");
  assert.equal(collected[0]?.prompt, "Can I get a tea, please?");

  const laterCorrect: LessonsState = {
    progress: {
      "desk-talk:desk-order": {
        ...progress,
        attempts: [
          { taskId: "desk-order-type", correct: false, given: "кофе" },
          { taskId: "desk-order-type", correct: true, given: "Можно чай, пожалуйста?" },
        ],
      },
    },
  };
  assert.deepEqual(collectMistakesFromLessons(laterCorrect), []);
});

test("visible mistakes merge stored items with collected lesson attempts", () => {
  const stored = {
    items: [
      {
        source: "card" as const,
        id: cardMistakeId(cardInput.deckId, cardInput.cardId),
        ...cardInput,
      },
    ],
  };
  const lessons: LessonsState = {
    progress: {
      "desk-talk:desk-order": {
        ...emptyLessonProgress("desk-talk", "desk-order"),
        attempts: [{ taskId: "desk-order-type", correct: false, given: "кофе" }],
      },
    },
  };
  const visible = listVisibleMistakes(stored, lessons);
  assert.equal(visible.length, 2);
});

test("broken mistakes storage does not crash", () => {
  assert.deepEqual(parseMistakesState("broken").items, []);
  assert.deepEqual(parseMistakesState(JSON.stringify({ items: "nope" })).items, []);
  assert.deepEqual(
    parseMistakesState(
      JSON.stringify({
        items: [{ source: "lesson", courseId: 1 }, { source: "card" }],
      }),
    ).items,
    [],
  );

  const memory = installMemoryStorage();
  memory.store.set(LEARN_E_MISTAKES_STORAGE_KEY, "{");
  resetLearnEMistakesClientForTests();
  assert.deepEqual(loadMistakesState().items, []);
});

test("failed mistakes save returns a failure flag", () => {
  const memory = installMemoryStorage();
  assert.equal(saveMistakesState(emptyMistakesState()), true);
  memory.failWrites = true;
  resetLearnEMistakesClientForTests();
  const saved = recordLessonMistake(lessonInput);
  assert.equal(saved, false);
  const snapshot = getLearnEMistakesSnapshot();
  assert.equal(snapshot.saveFailed, true);
  assert.deepEqual(snapshot.state.items, []);
  assert.deepEqual(loadMistakesState().items, []);
});
