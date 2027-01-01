"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { CourseCardLink } from "@/components/course-card-link";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import { searchCourses } from "@/lib/courses";

export function CoursesScreen() {
  const [query, setQuery] = useState("");
  const courses = useMemo(() => searchCourses(query), [query]);

  return (
    <AppShell>
      <Stack testId="courses-screen">
        <Typography as="h1" variant="title">
          Курсы
        </Typography>
        <Typography variant="lead">
          Несколько своих маршрутов. Выбери курс из списка и прочитай его
          описание.
        </Typography>
        <Label look="search">
          Поиск по каталогу
          <Input
            testId="courses-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Название или тема"
          />
        </Label>
        {courses.length === 0 ? (
          <EmptyState
            title="Ничего не нашлось"
            text="По этому запросу курсов нет. Сбрось поиск и посмотри каталог целиком."
            action={
              <Button
                variant="primary"
                testId="courses-search-reset"
                onClick={() => setQuery("")}
              >
                Сбросить поиск
              </Button>
            }
          />
        ) : (
          <Stack look="courses">
            {courses.map((course) => (
              <CourseCardLink key={course.id} course={course} />
            ))}
          </Stack>
        )}
      </Stack>
    </AppShell>
  );
}
