"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { searchCourses } from "@/lib/courses";
import { useLearnEStore } from "@/lib/learn-e-store";

export default function HomePage() {
  const { state } = useLearnEStore();
  const [query, setQuery] = useState("");
  const courses = useMemo(() => searchCourses(query), [query]);
  const searching = query.trim().length > 0;

  return (
    <AppShell>
      <div className="page-stack" data-testid="home-screen">
        <div className="home-hero">
          <h1 className="page-title">Привет</h1>
          <p className="page-lead">
            Каталог открыт. Можно выбрать курс или заглянуть в карточки.
          </p>
          <label className="search-field">
            Поиск по курсам
            <input
              data-testid="home-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Название или тема"
            />
          </label>
        </div>

        {searching && courses.length === 0 ? (
          <EmptyState
            title="Ничего не нашлось"
            text="По этому запросу курсов нет. Сбрось поиск и посмотри каталог целиком."
            action={
              <button
                type="button"
                className="btn-primary"
                data-testid="search-reset"
                onClick={() => setQuery("")}
              >
                Сбросить поиск
              </button>
            }
          />
        ) : (
          <>
            <section className="home-card">
              <h2>Сегодняшний план</h2>
              <p>
                Минуты из опроса: {state.survey.minutes ?? "—"}. Уроки появятся
                в следующей волне, сейчас это заглушка.
              </p>
            </section>
            <section className="page-stack">
              <h2 className="page-title" style={{ fontSize: 22 }}>
                Курсы
              </h2>
              <div className="course-list">
                {courses.map((course) => (
                  <article key={course.id} className="course-card">
                    <h2>{course.title}</h2>
                    <p>{course.summary}</p>
                    <p className="course-meta">
                      {course.level} · {course.lessons} уроков
                    </p>
                  </article>
                ))}
              </div>
              <Link href="/courses" className="btn-secondary">
                Открыть каталог
              </Link>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
