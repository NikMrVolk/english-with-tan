"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { CourseCardLink } from "@/components/course-card-link";
import { EmptyState } from "@/components/empty-state";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import { searchCourses } from "@/lib/courses";
import { useLearnEStore } from "@/lib/learn-e-store";

export function HomeScreen() {
  const { state } = useLearnEStore();
  const [query, setQuery] = useState("");
  const courses = useMemo(() => searchCourses(query), [query]);
  const searching = query.trim().length > 0;

  return (
    <AppShell>
      <Stack testId="home-screen">
        <Stack look="hero">
          <Typography as="h1" variant="title">
            Привет
          </Typography>
          <Typography variant="lead">
            Каталог открыт. Можно выбрать курс или заглянуть в карточки.
          </Typography>
          <Label look="search">
            Поиск по курсам
            <Input
              testId="home-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Название или тема"
            />
          </Label>
        </Stack>

        {searching && courses.length === 0 ? (
          <EmptyState
            title="Ничего не нашлось"
            text="По этому запросу курсов нет. Сбрось поиск и посмотри каталог целиком."
            action={
              <Button
                variant="primary"
                testId="search-reset"
                onClick={() => setQuery("")}
              >
                Сбросить поиск
              </Button>
            }
          />
        ) : (
          <>
            <Card look="home" as="section">
              <Typography as="h2">Сегодняшний план</Typography>
              <Typography>
                Минуты из опроса: {state.survey.minutes ?? "—"}. Выбери курс
                из списка ниже и прочитай его описание.
              </Typography>
            </Card>
            <Stack as="section">
              <Typography as="h2" variant="sectionTitle">
                Курсы
              </Typography>
              <Stack look="courses">
                {courses.map((course) => (
                  <CourseCardLink key={course.id} course={course} />
                ))}
              </Stack>
              <AppLink href="/courses" variant="secondary">
                Открыть каталог
              </AppLink>
            </Stack>
          </>
        )}
      </Stack>
    </AppShell>
  );
}
