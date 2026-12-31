import type { Lesson, LessonTask } from "./learn-e-lessons-types";

function task(
  partial: Omit<LessonTask, "acceptedEn" | "choicesRu"> & {
    acceptedEn?: string[];
    choicesRu?: string[];
  },
): LessonTask {
  return {
    ...partial,
    acceptedEn: partial.acceptedEn ?? [partial.speakEn, partial.promptEn],
    choicesRu: partial.choicesRu ?? [
      partial.translationRu,
      "Это не тот ответ",
      "Повторите позже",
    ],
  };
}

export const LESSONS: Lesson[] = [
  {
    id: "desk-order",
    courseId: "desk-talk",
    title: "Заказ у стойки",
    summary: "Попросить напиток и назвать размер.",
    art: "counter",
    tasks: [
      task({
        id: "desk-order-type",
        kind: "type",
        promptEn: "Can I get a tea, please?",
        speakEn: "Can I get a tea, please?",
        translationRu: "Можно мне чай, пожалуйста?",
        acceptedRu: [
          "Можно мне чай, пожалуйста?",
          "Можно чай, пожалуйста?",
          "Мне чай, пожалуйста",
        ],
        assembleWord: "tea",
      }),
      task({
        id: "desk-order-choice",
        kind: "choice",
        promptEn: "A small cup or a large one?",
        speakEn: "A small cup or a large one?",
        translationRu: "Маленькую чашку или большую?",
        acceptedRu: ["Маленькую чашку или большую?"],
        choicesRu: [
          "Маленькую чашку или большую?",
          "Где здесь выход?",
          "Счёт уже оплачен",
        ],
        assembleWord: "cup",
      }),
      task({
        id: "desk-order-assemble",
        kind: "assemble",
        promptEn: "Please bring a glass of water.",
        speakEn: "Please bring a glass of water.",
        translationRu: "Принесите, пожалуйста, стакан воды.",
        acceptedRu: ["Принесите, пожалуйста, стакан воды."],
        assembleWord: "water",
      }),
      task({
        id: "desk-order-voice",
        kind: "voice",
        promptEn: "I would like a sandwich.",
        speakEn: "I would like a sandwich.",
        translationRu: "Я бы хотел сэндвич.",
        acceptedRu: ["Я бы хотел сэндвич.", "Я бы хотела сэндвич."],
        acceptedEn: [
          "I would like a sandwich.",
          "I'd like a sandwich.",
          "I would like a sandwich",
        ],
        assembleWord: "sandwich",
      }),
    ],
  },
  {
    id: "desk-menu",
    courseId: "desk-talk",
    title: "Вопрос по меню",
    summary: "Уточнить состав и наличие блюда.",
    art: "menu",
    tasks: [
      task({
        id: "desk-menu-type",
        kind: "type",
        promptEn: "Do you have soup today?",
        speakEn: "Do you have soup today?",
        translationRu: "У вас сегодня есть суп?",
        acceptedRu: ["У вас сегодня есть суп?", "Есть ли сегодня суп?"],
        assembleWord: "soup",
      }),
      task({
        id: "desk-menu-choice",
        kind: "choice",
        promptEn: "Is this dish spicy?",
        speakEn: "Is this dish spicy?",
        translationRu: "Это блюдо острое?",
        acceptedRu: ["Это блюдо острое?"],
        choicesRu: ["Это блюдо острое?", "Можно карту?", "Где остановка?"],
        assembleWord: "dish",
      }),
      task({
        id: "desk-menu-assemble",
        kind: "assemble",
        promptEn: "What is in this salad?",
        speakEn: "What is in this salad?",
        translationRu: "Что входит в этот салат?",
        acceptedRu: ["Что входит в этот салат?", "Что в этом салате?"],
        assembleWord: "salad",
      }),
      task({
        id: "desk-menu-voice",
        kind: "voice",
        promptEn: "Could you show me the menu?",
        speakEn: "Could you show me the menu?",
        translationRu: "Не могли бы вы показать меню?",
        acceptedRu: ["Не могли бы вы показать меню?", "Покажите меню"],
        acceptedEn: [
          "Could you show me the menu?",
          "Could you show me the menu",
          "Can you show me the menu?",
        ],
        assembleWord: "menu",
      }),
    ],
  },
  {
    id: "desk-pay",
    courseId: "desk-talk",
    title: "Оплата у кассы",
    summary: "Спросить сумму и способ оплаты.",
    art: "pay",
    tasks: [
      task({
        id: "desk-pay-type",
        kind: "type",
        promptEn: "How much is it?",
        speakEn: "How much is it?",
        translationRu: "Сколько это стоит?",
        acceptedRu: ["Сколько это стоит?", "Сколько с меня?"],
        assembleWord: "much",
      }),
      task({
        id: "desk-pay-choice",
        kind: "choice",
        promptEn: "Can I pay by card?",
        speakEn: "Can I pay by card?",
        translationRu: "Можно оплатить картой?",
        acceptedRu: ["Можно оплатить картой?"],
        choicesRu: [
          "Можно оплатить картой?",
          "Где туалет?",
          "Принесите ещё салфетки",
        ],
        assembleWord: "card",
      }),
      task({
        id: "desk-pay-assemble",
        kind: "assemble",
        promptEn: "Please keep the change.",
        speakEn: "Please keep the change.",
        translationRu: "Сдачу оставьте себе.",
        acceptedRu: ["Сдачу оставьте себе.", "Оставьте сдачу себе"],
        assembleWord: "change",
      }),
      task({
        id: "desk-pay-voice",
        kind: "voice",
        promptEn: "Here is the cash.",
        speakEn: "Here is the cash.",
        translationRu: "Вот наличные.",
        acceptedRu: ["Вот наличные.", "Вот деньги"],
        acceptedEn: ["Here is the cash.", "Here is the cash", "Here's the cash."],
        assembleWord: "cash",
      }),
    ],
  },
  {
    id: "desk-receipt",
    courseId: "desk-talk",
    title: "Чек и пакет",
    summary: "Попросить чек и упаковать заказ.",
    art: "receipt",
    tasks: [
      task({
        id: "desk-receipt-type",
        kind: "type",
        promptEn: "Can I have the receipt?",
        speakEn: "Can I have the receipt?",
        translationRu: "Можно чек?",
        acceptedRu: ["Можно чек?", "Дайте чек, пожалуйста"],
        assembleWord: "receipt",
      }),
      task({
        id: "desk-receipt-choice",
        kind: "choice",
        promptEn: "Is this to go?",
        speakEn: "Is this to go?",
        translationRu: "Это с собой?",
        acceptedRu: ["Это с собой?"],
        choicesRu: ["Это с собой?", "Который час?", "Билет уже куплен"],
        assembleWord: "go",
      }),
      task({
        id: "desk-receipt-assemble",
        kind: "assemble",
        promptEn: "Please put it in a bag.",
        speakEn: "Please put it in a bag.",
        translationRu: "Положите это в пакет, пожалуйста.",
        acceptedRu: ["Положите это в пакет, пожалуйста.", "Упакуйте в пакет"],
        assembleWord: "bag",
      }),
      task({
        id: "desk-receipt-voice",
        kind: "voice",
        promptEn: "Thank you, have a nice day.",
        speakEn: "Thank you, have a nice day.",
        translationRu: "Спасибо, хорошего дня.",
        acceptedRu: ["Спасибо, хорошего дня.", "Спасибо, хорошего дня"],
        acceptedEn: [
          "Thank you, have a nice day.",
          "Thank you have a nice day",
          "Thanks, have a nice day.",
        ],
        assembleWord: "day",
      }),
    ],
  },
  {
    id: "city-street",
    courseId: "city-walk",
    title: "Вопрос на улице",
    summary: "Спросить дорогу и понять короткий ответ.",
    art: "street",
    tasks: [
      task({
        id: "city-street-type",
        kind: "type",
        promptEn: "Where is the station?",
        speakEn: "Where is the station?",
        translationRu: "Где вокзал?",
        acceptedRu: ["Где вокзал?", "Где станция?"],
        assembleWord: "station",
      }),
      task({
        id: "city-street-choice",
        kind: "choice",
        promptEn: "Is it far from here?",
        speakEn: "Is it far from here?",
        translationRu: "Это далеко отсюда?",
        acceptedRu: ["Это далеко отсюда?"],
        choicesRu: ["Это далеко отсюда?", "Можно чай?", "Счёт, пожалуйста"],
        assembleWord: "far",
      }),
      task({
        id: "city-street-assemble",
        kind: "assemble",
        promptEn: "Turn left at the corner.",
        speakEn: "Turn left at the corner.",
        translationRu: "Поверните налево на углу.",
        acceptedRu: ["Поверните налево на углу.", "На углу налево"],
        assembleWord: "left",
      }),
      task({
        id: "city-street-voice",
        kind: "voice",
        promptEn: "Go straight for two blocks.",
        speakEn: "Go straight for two blocks.",
        translationRu: "Идите прямо два квартала.",
        acceptedRu: ["Идите прямо два квартала.", "Прямо два квартала"],
        acceptedEn: [
          "Go straight for two blocks.",
          "Go straight for two blocks",
        ],
        assembleWord: "straight",
      }),
    ],
  },
  {
    id: "city-bus",
    courseId: "city-walk",
    title: "Автобус и остановка",
    summary: "Уточнить маршрут и место выхода.",
    art: "bus",
    tasks: [
      task({
        id: "city-bus-type",
        kind: "type",
        promptEn: "Does this bus go downtown?",
        speakEn: "Does this bus go downtown?",
        translationRu: "Этот автобус идёт в центр?",
        acceptedRu: ["Этот автобус идёт в центр?", "Этот автобус идет в центр?"],
        assembleWord: "bus",
      }),
      task({
        id: "city-bus-choice",
        kind: "choice",
        promptEn: "Where should I get off?",
        speakEn: "Where should I get off?",
        translationRu: "Где мне выйти?",
        acceptedRu: ["Где мне выйти?"],
        choicesRu: ["Где мне выйти?", "Можно чек?", "Это блюдо острое?"],
        assembleWord: "off",
      }),
      task({
        id: "city-bus-assemble",
        kind: "assemble",
        promptEn: "The next stop is the museum.",
        speakEn: "The next stop is the museum.",
        translationRu: "Следующая остановка — музей.",
        acceptedRu: ["Следующая остановка — музей.", "Следующая остановка музей"],
        assembleWord: "stop",
      }),
      task({
        id: "city-bus-voice",
        kind: "voice",
        promptEn: "Please tell me when to get off.",
        speakEn: "Please tell me when to get off.",
        translationRu: "Подскажите, пожалуйста, когда выходить.",
        acceptedRu: [
          "Подскажите, пожалуйста, когда выходить.",
          "Скажите, когда выходить",
        ],
        acceptedEn: [
          "Please tell me when to get off.",
          "Please tell me when to get off",
        ],
        assembleWord: "tell",
      }),
    ],
  },
  {
    id: "city-ticket",
    courseId: "city-walk",
    title: "Билет на месте",
    summary: "Купить билет и спросить время.",
    art: "ticket",
    tasks: [
      task({
        id: "city-ticket-type",
        kind: "type",
        promptEn: "One ticket, please.",
        speakEn: "One ticket, please.",
        translationRu: "Один билет, пожалуйста.",
        acceptedRu: ["Один билет, пожалуйста.", "Билет, пожалуйста"],
        assembleWord: "ticket",
      }),
      task({
        id: "city-ticket-choice",
        kind: "choice",
        promptEn: "When does the next train leave?",
        speakEn: "When does the next train leave?",
        translationRu: "Когда отправляется следующий поезд?",
        acceptedRu: ["Когда отправляется следующий поезд?"],
        choicesRu: [
          "Когда отправляется следующий поезд?",
          "Можно оплатить картой?",
          "Положите в пакет",
        ],
        assembleWord: "train",
      }),
      task({
        id: "city-ticket-assemble",
        kind: "assemble",
        promptEn: "The platform is over there.",
        speakEn: "The platform is over there.",
        translationRu: "Платформа вон там.",
        acceptedRu: ["Платформа вон там.", "Платформа там"],
        assembleWord: "platform",
      }),
      task({
        id: "city-ticket-voice",
        kind: "voice",
        promptEn: "I need a return ticket.",
        speakEn: "I need a return ticket.",
        translationRu: "Мне нужен обратный билет.",
        acceptedRu: ["Мне нужен обратный билет.", "Нужен билет туда и обратно"],
        acceptedEn: [
          "I need a return ticket.",
          "I need a return ticket",
        ],
        assembleWord: "return",
      }),
    ],
  },
];

export function lessonsForCourse(courseId: string): Lesson[] {
  return LESSONS.filter((lesson) => lesson.courseId === courseId);
}

export function findLesson(
  courseId: string,
  lessonId: string,
): Lesson | undefined {
  return LESSONS.find(
    (lesson) => lesson.courseId === courseId && lesson.id === lessonId,
  );
}

export function firstLessonForCourse(courseId: string): Lesson | undefined {
  return lessonsForCourse(courseId)[0];
}

export function shuffleLetters(word: string, seed: string): string[] {
  const letters = word.split("");
  let hash = 0;
  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }

  for (let index = letters.length - 1; index > 0; index -= 1) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const swapIndex = hash % (index + 1);
    const current = letters[index];
    letters[index] = letters[swapIndex] ?? current;
    letters[swapIndex] = current;
  }

  if (letters.join("") === word && letters.length > 1) {
    const first = letters[0] ?? "";
    letters[0] = letters[1] ?? first;
    letters[1] = first;
  }

  return letters;
}
