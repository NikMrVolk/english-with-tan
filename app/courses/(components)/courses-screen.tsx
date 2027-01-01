"use client";

import { useMemo, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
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
  const intl = useIntl();
  const [query, setQuery] = useState("");
  const courses = useMemo(() => searchCourses(query), [query]);

  return (
    <AppShell>
      <Stack testId="courses-screen">
        <Typography as="h1" variant="title">
          <FormattedMessage id="nav.courses" />
        </Typography>
        <Typography variant="lead">
          <FormattedMessage id="courses.lead" />
        </Typography>
        <Label look="search">
          <FormattedMessage id="courses.search" />
          <Input
            testId="courses-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={intl.formatMessage({ id: "common.searchPlaceholder" })}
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
