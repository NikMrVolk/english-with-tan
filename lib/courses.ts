import type { Course } from "./learn-e-types";

export const COURSES: Course[] = [
  {
    id: "desk-talk",
    title: "Разговор у стойки",
    summary: "Короткие реплики для кафе, кассы и стойки информации.",
    level: "Начальный",
    lessons: 8,
    topic: "travel",
  },
  {
    id: "work-mail",
    title: "Письма без черновика",
    summary: "Рабочие письма, статусы и короткие созвоны.",
    level: "Средний",
    lessons: 10,
    topic: "work",
  },
  {
    id: "city-walk",
    title: "Город за выходные",
    summary: "Маршрут, транспорт и вопросы на улице.",
    level: "Начальный",
    lessons: 7,
    topic: "travel",
  },
  {
    id: "quiet-interview",
    title: "Собеседование спокойно",
    summary: "Рассказ об опыте, вопросы работодателю и ответы без спешки.",
    level: "Выше среднего",
    lessons: 9,
    topic: "work",
  },
  {
    id: "series-ear",
    title: "Сериал без паузы",
    summary: "Понимание живой речи на бытовых сценах.",
    level: "Средний",
    lessons: 12,
    topic: "film",
  },
];

export function findCourse(id: string): Course | undefined {
  return COURSES.find((course) => course.id === id);
}

export function searchCourses(query: string): Course[] {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return COURSES;
  }

  return COURSES.filter((course) => {
    const haystack = `${course.title} ${course.summary} ${course.level}`.toLowerCase();
    return haystack.includes(needle);
  });
}
