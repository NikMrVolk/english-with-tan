"use client";

import { useState, useSyncExternalStore } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { LearnESaveBanner } from "@/components/learn-e-save-banner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loading } from "@/components/ui/loading";
import { MistakesBoard } from "@/components/ui/mistakes-board";
import { MistakesFilters } from "@/components/ui/mistakes-filters";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import { useLearnECards } from "@/lib/learn-e-cards-storage";
import {
  getLessonsReadyServerSnapshot,
  getLessonsReadySnapshot,
  getLessonsServerSnapshot,
  getLessonsSnapshot,
  subscribeLessons,
  subscribeLessonsReady,
} from "@/lib/learn-e-lessons-storage";
import { listVisibleMistakes } from "@/lib/learn-e-mistakes";
import { useLearnEMistakes } from "@/lib/learn-e-mistakes-storage";
import {
  getLearnEProfileServerSnapshot,
  getLearnEProfileSnapshot,
  subscribeLearnEProfile,
} from "@/lib/learn-e-profile";
import { MistakesListItem } from "../mistakes-list-item/mistakes-list-item";
import { MistakesRetryPanel } from "../mistakes-retry-panel/mistakes-retry-panel";
import {
  MISTAKE_FILTERS,
  matchesFilter,
  matchesQuery,
  mistakeFilterMessageId,
  mistakeKindMessageId,
  relatedInfo,
  type MistakeFilter,
} from "./mistakes-select";

export function MistakesScreen() {
  const intl = useIntl();
  const mistakes = useLearnEMistakes();
  const cards = useLearnECards();
  const profile = useSyncExternalStore(
    subscribeLearnEProfile,
    getLearnEProfileSnapshot,
    getLearnEProfileServerSnapshot,
  );
  const lessonsReady = useSyncExternalStore(
    subscribeLessonsReady,
    getLessonsReadySnapshot,
    getLessonsReadyServerSnapshot,
  );
  const lessons = useSyncExternalStore(
    subscribeLessons,
    getLessonsSnapshot,
    getLessonsServerSnapshot,
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MistakeFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const relatedLabels = {
    course: intl.formatMessage({ id: "mistakes.fallbackCourse" }),
    lesson: intl.formatMessage({ id: "mistakes.fallbackLesson" }),
    deck: intl.formatMessage({ id: "mistakes.fallbackDeck" }),
    relatedLesson: (course: string, lesson: string) =>
      intl.formatMessage(
        { id: "mistakes.relatedLesson" },
        { course, lesson },
      ),
  };

  const visible = listVisibleMistakes(mistakes.state, lessons);

  const filtered = visible.filter((mistake) => {
    const related = relatedInfo(mistake, cards.state, relatedLabels);
    const kindLabel = intl.formatMessage({
      id: mistakeKindMessageId(mistake),
    });
    return (
      matchesFilter(mistake, filter) &&
      matchesQuery(mistake, query, related.label, kindLabel)
    );
  });

  function changeQuery(value: string) {
    setQuery(value);
  }

  function resetFilters() {
    setQuery("");
    setFilter("all");
  }

  function selectFilter(id: string) {
    setFilter(id as MistakeFilter);
  }

  function selectMistake(id: string) {
    setSelectedId(id);
  }

  if (!mistakes.ready || !lessonsReady || !cards.ready) {
    return (
      <AppShell>
        <Loading />
      </AppShell>
    );
  }

  const selected =
    filtered.find((mistake) => mistake.id === selectedId) ?? filtered[0] ?? null;

  const banners = (
    <>
      <LearnESaveBanner
        visible={mistakes.saveFailed}
        testId="mistakes-save-error"
      />
      <LearnESaveBanner
        visible={profile.saveFailed}
        testId="mistakes-day-save-error"
        text={intl.formatMessage({ id: "save.dayFailed" })}
      />
    </>
  );

  if (visible.length === 0) {
    return (
      <AppShell>
        <Stack look="mistakes" testId="mistakes-screen">
          <Typography as="h1" variant="mistakesTitle">
            <FormattedMessage id="nav.mistakes" />
          </Typography>
          {banners}
          <EmptyState
            title={intl.formatMessage({ id: "mistakes.emptyTitle" })}
            text={intl.formatMessage({ id: "mistakes.emptyText" })}
          />
        </Stack>
      </AppShell>
    );
  }

  const filterItems = MISTAKE_FILTERS.map((id) => ({
    id,
    label: intl.formatMessage({ id: mistakeFilterMessageId(id) }),
    testId: `mistakes-filter-${id}`,
  }));

  const searchAndFilters = (
    <>
      <Label look="mistakes">
        <FormattedMessage id="mistakes.search" />
        <Input
          look="mistakes"
          testId="mistakes-search"
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
          placeholder={intl.formatMessage({
            id: "mistakes.searchPlaceholder",
          })}
        />
      </Label>
      <MistakesFilters
        items={filterItems}
        active={filter}
        onSelect={selectFilter}
        testId="mistakes-filters"
      />
    </>
  );

  if (filtered.length === 0) {
    return (
      <AppShell>
        <Stack look="mistakes" testId="mistakes-screen">
          <Typography as="h1" variant="mistakesTitle">
            <FormattedMessage id="nav.mistakes" />
          </Typography>
          <Typography variant="mistakesLead">
            <FormattedMessage id="mistakes.lead" />
          </Typography>
          {banners}
          {searchAndFilters}
          <EmptyState
            title={intl.formatMessage({ id: "common.emptySearchTitle" })}
            text={intl.formatMessage({ id: "mistakes.emptySearch" })}
            action={
              <Button
                variant="primary"
                testId="mistakes-search-reset"
                onClick={resetFilters}
              >
                <FormattedMessage id="common.resetSearch" />
              </Button>
            }
          />
        </Stack>
      </AppShell>
    );
  }

  const selectedRelated = selected
    ? relatedInfo(selected, cards.state, relatedLabels)
    : null;

  return (
    <AppShell>
      <Stack look="mistakes" testId="mistakes-screen">
        <Typography as="h1" variant="mistakesTitle">
          <FormattedMessage id="nav.mistakes" />
        </Typography>
        <Typography variant="mistakesLead">
          <FormattedMessage id="mistakes.lead" />
        </Typography>
        {banners}
        {searchAndFilters}
        <MistakesBoard
          testId="mistakes-board"
          list={filtered.map((mistake) => {
            const related = relatedInfo(mistake, cards.state, relatedLabels);
            return (
              <MistakesListItem
                key={mistake.id}
                mistake={mistake}
                relatedLabel={related.label}
                relatedHref={related.href}
                current={selected?.id === mistake.id}
                onSelect={selectMistake}
              />
            );
          })}
          retry={
            selected && selectedRelated ? (
              <MistakesRetryPanel
                key={selected.id}
                mistake={selected}
                relatedLabel={selectedRelated.label}
                relatedHref={selectedRelated.href}
              />
            ) : null
          }
        />
      </Stack>
    </AppShell>
  );
}
