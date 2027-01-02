"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { CatalogList } from "@/components/ui/catalog-list";
import { CatalogScreen } from "@/components/ui/catalog-screen";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Typography } from "@/components/ui/typography";
import { searchCourses } from "@/lib/courses";
import {
  getLessonsReadyServerSnapshot,
  getLessonsReadySnapshot,
  getLessonsServerSnapshot,
  getLessonsSnapshot,
  subscribeLessons,
  subscribeLessonsReady,
} from "@/lib/learn-e-lessons-storage";
import { CatalogCourseCard } from "../catalog-course-card";
import { catalogProgress } from "./courses-select";

export function CoursesScreen() {
  const intl = useIntl();
  const [query, setQuery] = useState("");
  const courses = useMemo(() => searchCourses(query), [query]);
  const ready = useSyncExternalStore(
    subscribeLessonsReady,
    getLessonsReadySnapshot,
    getLessonsReadyServerSnapshot,
  );
  const lessons = useSyncExternalStore(
    subscribeLessons,
    getLessonsSnapshot,
    getLessonsServerSnapshot,
  );

  return (
    <AppShell>
      <CatalogScreen testId="courses-screen">
        <Typography as="h1" variant="catalogTitle">
          <FormattedMessage id="nav.courses" />
        </Typography>
        <Typography variant="catalogLead">
          <FormattedMessage id="courses.lead" />
        </Typography>
        <Label look="hidden">
          <FormattedMessage id="courses.search" />
          <Input
            look="catalogSearch"
            testId="courses-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={intl.formatMessage({
              id: "courses.searchPlaceholder",
            })}
          />
        </Label>
        {courses.length === 0 ? (
          <EmptyState
            title={intl.formatMessage({ id: "common.emptySearchTitle" })}
            text={intl.formatMessage({ id: "common.emptyCourses" })}
            action={
              <Button
                variant="primary"
                testId="courses-search-reset"
                onClick={() => setQuery("")}
              >
                <FormattedMessage id="common.resetSearch" />
              </Button>
            }
          />
        ) : (
          <>
            <Typography variant="meta" testId="courses-count">
              <FormattedMessage
                id="courses.count"
                values={{ count: courses.length }}
              />
            </Typography>
            <CatalogList>
              {courses.map((course) => {
                const progress = catalogProgress(lessons, course.id);

                return (
                  <CatalogCourseCard
                    key={course.id}
                    course={course}
                    completed={progress.completed}
                    total={progress.total}
                    showProgress={ready && progress.started}
                  />
                );
              })}
            </CatalogList>
          </>
        )}
      </CatalogScreen>
    </AppShell>
  );
}
