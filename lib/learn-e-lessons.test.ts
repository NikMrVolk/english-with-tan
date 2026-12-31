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
import { COURSES } from "./courses";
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
import type { LessonTask, LessonWordPreview } from "./learn-e-lessons-types";

const preview: LessonWordPreview = {
  wordEn: "tea",
  transcription: "/tiː/",
  syllables: "[tea]",
  translationRu: "чай",
  exampleEn: "Can I get a tea, please?",
  exampleRu: "Можно мне чай, пожалуйста?",
  relatedWords: [
    {
      wordEn: "cup",
      translationRu: "чашка",
      exampleEn: "A small cup is enough.",
    },
  ],
  level: "A1",
  partOfSpeechRu: "существительное",
};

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
  preview,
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

test("every catalog course has lessons and an honest lesson count", () => {
  assert.equal(COURSES.length, 5);
  assert.equal(firstLessonForCourse("desk-talk")?.id, "desk-order");
  assert.equal(findLesson("desk-talk", "desk-order")?.courseId, "desk-talk");
  assert.equal(findLesson("desk-talk", "missing"), undefined);

  for (const course of COURSES) {
    const lessons = lessonsForCourse(course.id);
    assert.ok(lessons.length >= 1, course.id);
    assert.equal(course.lessons, lessons.length, course.id);
    assert.equal(firstLessonForCourse(course.id)?.courseId, course.id);

    for (const lesson of lessons) {
      const kinds = new Set(lesson.tasks.map((item) => item.kind));
      assert.equal(kinds.has("type"), true, lesson.id);
      assert.equal(kinds.has("choice"), true, lesson.id);
      assert.equal(kinds.has("assemble"), true, lesson.id);
      assert.equal(kinds.has("voice"), true, lesson.id);

      for (const item of lesson.tasks) {
        const word = item.preview;
        assert.ok(word.wordEn.trim().length > 0, item.id);
        assert.match(word.transcription, /^\/.+\/$/);
        assert.match(word.syllables, /^\[.+\]$/);
        assert.ok(word.translationRu.trim().length > 0, item.id);
        assert.ok(word.exampleEn.trim().length > 0, item.id);
        assert.ok(word.exampleRu.trim().length > 0, item.id);
        assert.ok(word.relatedWords.length >= 1, item.id);
        assert.ok(word.level.trim().length > 0, item.id);
        assert.ok(word.partOfSpeechRu.trim().length > 0, item.id);
        for (const related of word.relatedWords) {
          assert.ok(related.wordEn.trim().length > 0, item.id);
          assert.ok(related.translationRu.trim().length > 0, item.id);
          assert.ok(related.exampleEn.trim().length > 0, item.id);
        }
      }
    }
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
