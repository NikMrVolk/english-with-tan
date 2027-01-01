"use client";

import { useMemo, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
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
  const intl = useIntl();
  const { state } = useLearnEStore();
  const [query, setQuery] = useState("");
  const courses = useMemo(() => searchCourses(query), [query]);
  const searching = query.trim().length > 0;
  const minutes =
    state.survey.minutes ?? intl.formatMessage({ id: "common.dash" });

  return (
    <AppShell>
      <Stack testId="home-screen">
        <Stack look="hero">
          <Typography as="h1" variant="title">
            <FormattedMessage id="home.hello" />
          </Typography>
          <Typography variant="lead">
            <FormattedMessage id="home.lead" />
          </Typography>
          <Label look="search">
            <FormattedMessage id="home.search" />
            <Input
              testId="home-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={intl.formatMessage({ id: "common.searchPlaceholder" })}
            />
          </Label>
        </Stack>

        {searching && courses.length === 0 ? (
          <EmptyState
            title={intl.formatMessage({ id: "common.emptySearchTitle" })}
            text={intl.formatMessage({ id: "common.emptyCourses" })}
            action={
              <Button
                variant="primary"
                testId="search-reset"
                onClick={() => setQuery("")}
              >
                <FormattedMessage id="common.resetSearch" />
              </Button>
            }
          />
        ) : (
          <>
            <Card look="home" as="section">
              <Typography as="h2">
                <FormattedMessage id="home.plan" />
              </Typography>
              <Typography>
                <FormattedMessage id="home.planText" values={{ minutes }} />
              </Typography>
            </Card>
            <Stack as="section">
              <Typography as="h2" variant="sectionTitle">
                <FormattedMessage id="nav.courses" />
              </Typography>
              <Stack look="courses">
                {courses.map((course) => (
                  <CourseCardLink key={course.id} course={course} />
                ))}
              </Stack>
              <AppLink href="/courses" variant="secondary">
                <FormattedMessage id="home.openCatalog" />
              </AppLink>
            </Stack>
          </>
        )}
      </Stack>
    </AppShell>
  );
}
