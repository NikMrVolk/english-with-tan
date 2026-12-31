import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkAssembledWord,
  checkChoiceAnswer,
  checkLessonAnswer,
  checkTypedTranslation,
  checkVoiceAnswer,
  expectedAnswerText,
  fallbackKindsForVoice,
  normalizeLessonText,
} from "./learn-e-answer";
import {
  findLesson,
  firstLessonForCourse,
  lessonsForCourse,
  shuffleLetters,
} from "./learn-e-lessons";
import {
  emptyLessonProgress,
  lessonProgressKey,
  parseLessonsState,
} from "./learn-e-lessons-storage";
import type { LessonTask } from "./learn-e-lessons-types";

const typeTask: LessonTask = {
  id: "t1",
  kind: "type",
  promptEn: "Can I get a tea, please?",
  speakEn: "Can I get a tea, please?",
  translationRu: "Можно мне чай, пожалуйста?",
  acceptedRu: ["Можно мне чай, пожалуйста?", "Можно чай, пожалуйста?"],
  acceptedEn: ["Can I get a tea, please?"],
  choicesRu: ["Можно мне чай, пожалуйста?"],
  assembleWord: "tea",
};

test("normalizeLessonText ignores case, spaces and punctuation", () => {
  assert.equal(
    normalizeLessonText("  Можно мне чай, пожалуйста?  "),
    "можно мне чай пожалуйста",
  );
});

test("typed translation accepts listed Russian variants", () => {
  assert.equal(
    checkTypedTranslation("можно чай пожалуйста", typeTask.acceptedRu),
    true,
  );
  assert.equal(checkTypedTranslation("где вокзал", typeTask.acceptedRu), false);
  assert.equal(checkTypedTranslation("   ", typeTask.acceptedRu), false);
});

test("choice answer matches the correct Russian option", () => {
  assert.equal(
    checkChoiceAnswer("Можно мне чай, пожалуйста?", typeTask.acceptedRu),
    true,
  );
  assert.equal(checkChoiceAnswer("Где здесь выход?", typeTask.acceptedRu), false);
});

test("assembled word ignores spaces and case", () => {
  assert.equal(checkAssembledWord("Tea", "tea"), true);
  assert.equal(checkAssembledWord("t e a", "tea"), true);
  assert.equal(checkAssembledWord("eat", "tea"), false);
  assert.equal(checkAssembledWord("", "tea"), false);
});

test("voice answer matches English transcript", () => {
  assert.equal(
    checkVoiceAnswer("i would like a sandwich", ["I would like a sandwich."]),
    true,
  );
  assert.equal(
    checkVoiceAnswer("where is the station", ["I would like a sandwich."]),
    false,
  );
});

test("lesson answer dispatcher uses the task kind", () => {
  assert.equal(checkLessonAnswer(typeTask, "Можно чай, пожалуйста?"), true);
  assert.equal(
    checkLessonAnswer({ ...typeTask, kind: "assemble" }, "tea"),
    true,
  );
  assert.equal(
    checkLessonAnswer(
      {
        ...typeTask,
        kind: "voice",
        acceptedEn: ["I would like a sandwich."],
        acceptedRu: ["Я бы хотел сэндвич."],
      },
      "I would like a sandwich",
    ),
    true,
  );
  assert.equal(
    checkLessonAnswer(
      {
        ...typeTask,
        kind: "voice",
        acceptedEn: ["I would like a sandwich."],
        acceptedRu: ["Я бы хотел сэндвич."],
      },
      "Я бы хотел сэндвич.",
    ),
    true,
  );
});

test("expected answer text follows the task kind", () => {
  assert.equal(expectedAnswerText(typeTask), "Можно мне чай, пожалуйста?");
  assert.equal(
    expectedAnswerText({ ...typeTask, kind: "assemble" }),
    "tea",
  );
  assert.equal(
    expectedAnswerText({
      ...typeTask,
      kind: "voice",
      acceptedEn: ["I would like a sandwich."],
    }),
    "I would like a sandwich.",
  );
});

test("voice fallback keeps other answer kinds", () => {
  assert.deepEqual(fallbackKindsForVoice(), ["type", "choice", "assemble"]);
});

test("desk-talk and city-walk have lessons with every answer kind", () => {
  const desk = lessonsForCourse("desk-talk");
  const city = lessonsForCourse("city-walk");
  assert.ok(desk.length >= 1);
  assert.ok(city.length >= 1);
  assert.equal(firstLessonForCourse("desk-talk")?.id, "desk-order");
  assert.equal(findLesson("desk-talk", "desk-order")?.courseId, "desk-talk");
  assert.equal(findLesson("desk-talk", "missing"), undefined);

  for (const lesson of [...desk, ...city]) {
    const kinds = new Set(lesson.tasks.map((item) => item.kind));
    assert.equal(kinds.has("type"), true);
    assert.equal(kinds.has("choice"), true);
    assert.equal(kinds.has("assemble"), true);
    assert.equal(kinds.has("voice"), true);
  }
});

test("shuffleLetters is stable for the same seed and changes order", () => {
  const first = shuffleLetters("water", "desk-order-assemble");
  const second = shuffleLetters("water", "desk-order-assemble");
  assert.deepEqual(first, second);
  assert.notEqual(first.join(""), "water");
  assert.equal([...first].sort().join(""), [..."water"].sort().join(""));
});

test("lessons storage parses a separate progress key payload", () => {
  const parsed = parseLessonsState(
    JSON.stringify({
      progress: {
        "desk-talk:desk-order": {
          courseId: "desk-talk",
          lessonId: "desk-order",
          currentIndex: 2,
          correctCount: 1,
          wrongCount: 1,
          completed: false,
          lastCorrect: false,
          lastExpected: "tea",
          attempts: [{ taskId: "desk-order-type", correct: true, given: "чай" }],
        },
      },
    }),
  );

  assert.equal(lessonProgressKey("desk-talk", "desk-order"), "desk-talk:desk-order");
  assert.equal(parsed.progress["desk-talk:desk-order"]?.currentIndex, 2);
  assert.equal(parseLessonsState("broken").progress["desk-talk:desk-order"], undefined);
  assert.equal(emptyLessonProgress("desk-talk", "desk-order").completed, false);
});
