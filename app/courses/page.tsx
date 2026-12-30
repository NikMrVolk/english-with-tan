"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { searchCourses } from "@/lib/courses";

export default function CoursesPage() {
  const [query, setQuery] = useState("");
  const courses = useMemo(() => searchCourses(query), [query]);

  return (
    <AppShell>
      <div className="page-stack" data-testid="courses-screen">
        <h1 className="page-title">Курсы</h1>
        <p className="page-lead">
          Несколько своих маршрутов. Выбери курс из списка и прочитай его
          описание.
        </p>
        <label className="search-field">
          Поиск по каталогу
          <input
            data-testid="courses-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Название или тема"
          />
        </label>
        {courses.length === 0 ? (
          <EmptyState
            title="Ничего не нашлось"
            text="По этому запросу курсов нет. Сбрось поиск и посмотри каталог целиком."
            action={
              <button
                type="button"
                className="btn-primary"
                data-testid="courses-search-reset"
                onClick={() => setQuery("")}
              >
                Сбросить поиск
              </button>
            }
          />
        ) : (
          <div className="course-list">
            {courses.map((course) => (
              <article
                key={course.id}
                className="course-card"
                data-testid={`course-${course.id}`}
              >
                <h2>{course.title}</h2>
                <p>{course.summary}</p>
                <p className="course-meta">
                  {course.level} · {course.lessons} уроков
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
