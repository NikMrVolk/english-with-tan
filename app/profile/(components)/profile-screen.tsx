"use client";

import { useState, useSyncExternalStore } from "react";
import { useIntl } from "react-intl";
import { AppShell } from "@/components/app-shell";
import { LearnESaveBanner } from "@/components/learn-e-save-banner";
import { Loading } from "@/components/ui/loading";
import { ProfileAchievements } from "@/components/ui/profile-achievements";
import { ProfileHero } from "@/components/ui/profile-hero";
import { ProfileMetrics } from "@/components/ui/profile-metrics";
import { ProfileRadarCard } from "@/components/ui/profile-radar-card";
import { ProfileStreakCard } from "@/components/ui/profile-streak-card";
import { Stack } from "@/components/ui/stack";
import { Tabs } from "@/components/ui/tabs";
import { useLearnECards } from "@/lib/learn-e-cards-storage";
import {
  getLessonsReadyServerSnapshot,
  getLessonsReadySnapshot,
  getLessonsServerSnapshot,
  getLessonsSnapshot,
  subscribeLessons,
  subscribeLessonsReady,
} from "@/lib/learn-e-lessons-storage";
import {
  buildLearnEProfile,
  getLearnEProfileServerSnapshot,
  getLearnEProfileSnapshot,
  minskCalendarDate,
  shiftIsoDate,
  subscribeLearnEProfile,
} from "@/lib/learn-e-profile";

const WEEKDAY_IDS = [
  "profile.weekday.mon",
  "profile.weekday.tue",
  "profile.weekday.wed",
  "profile.weekday.thu",
  "profile.weekday.fri",
  "profile.weekday.sat",
  "profile.weekday.sun",
] as const;

function mondayOfWeek(today: string): string {
  const [year, month, day] = today.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const offset = weekday === 0 ? -6 : 1 - weekday;
  return shiftIsoDate(today, offset);
}

function weekDates(today: string): string[] {
  const monday = mondayOfWeek(today);
  return WEEKDAY_IDS.map((_, index) => shiftIsoDate(monday, index));
}

export function ProfileScreen() {
  const intl = useIntl();
  const [tab, setTab] = useState("progress");
  const profile = useSyncExternalStore(
    subscribeLearnEProfile,
    getLearnEProfileSnapshot,
    getLearnEProfileServerSnapshot,
  );
  const cards = useLearnECards();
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

  function selectTab(id: string) {
    setTab(id);
  }

  if (!cards.ready || !lessonsReady) {
    return (
      <AppShell>
        <Loading />
      </AppShell>
    );
  }

  const today = minskCalendarDate();
  const view = buildLearnEProfile({
    lessons,
    cards: cards.state,
    studyDays: profile.state.studyDays,
    today,
  });
  const studied = new Set(profile.state.studyDays);
  const days = weekDates(today);
  const earnedCount = view.achievements.filter((item) => item.earned).length;
  const levelName = intl.formatMessage({
    id: `profile.levelName.${view.level.id}`,
  });
  const radarAxes = view.radar.map((axis) => ({
    ...axis,
    label: intl.formatMessage({ id: `profile.axis.${axis.id}` }),
  }));
  const streakStarted = view.streakDays > 0;
  const streakTitle = streakStarted
    ? intl.formatMessage({ id: "profile.streakStarted" })
    : intl.formatMessage({ id: "profile.streakEmpty" });
  const streakLead = streakStarted
    ? intl.formatMessage({ id: "profile.streakStartedText" })
    : intl.formatMessage({ id: "profile.streakEmptyText" });
  const achievementItems = view.achievements.map((item) => {
    const status = item.earned
      ? intl.formatMessage({ id: "profile.earned" })
      : intl.formatMessage({ id: "profile.notEarned" });
    const title = intl.formatMessage({
      id: `profile.achievement.${item.id}`,
    });
    const lead = item.earned
      ? intl.formatMessage({ id: "profile.achievementEarnedText" })
      : intl.formatMessage({ id: "profile.achievementLockedText" });
    return {
      id: item.id,
      title: intl.formatMessage(
        { id: "profile.achievement" },
        { status, title },
      ),
      lead,
      earned: item.earned,
    };
  });

  return (
    <AppShell>
      <Stack testId="profile-screen">
        <ProfileHero
          title={intl.formatMessage({ id: "nav.profile" })}
          lead={intl.formatMessage({ id: "profile.lead" })}
          level={intl.formatMessage(
            { id: "profile.level" },
            { level: levelName },
          )}
          points={view.points}
          pointsLabel={intl.formatMessage({ id: "profile.pointsLabel" })}
          testId="profile-progress"
          pointsTestId="profile-points"
          levelTestId="profile-level"
        />
        <LearnESaveBanner
          visible={profile.saveFailed}
          testId="profile-save-error"
          text={intl.formatMessage({ id: "save.dayFailed" })}
        />
        <ProfileMetrics
          streakDays={view.streakDays}
          streakLabel={intl.formatMessage({ id: "profile.streakLabel" })}
          level={levelName}
          levelLabel={intl.formatMessage({ id: "profile.levelLabel" })}
          awards={intl.formatMessage(
            { id: "profile.achievementsCount" },
            {
              earned: earnedCount,
              total: view.achievements.length,
            },
          )}
          awardsLabel={intl.formatMessage({ id: "profile.achievements" })}
          testId="profile-metrics"
          streakTestId="profile-streak"
        />
        <Tabs
          items={[
            {
              id: "progress",
              label: intl.formatMessage({ id: "profile.tab.progress" }),
            },
            {
              id: "achievements",
              label: intl.formatMessage({ id: "profile.tab.achievements" }),
            },
          ]}
          active={tab}
          testId="profile-tabs"
          onSelect={selectTab}
        />
        {tab === "progress" ? (
          <Stack>
            <ProfileRadarCard
              title={intl.formatMessage({ id: "profile.radar" })}
              axes={radarAxes}
              testId="profile-radar"
              chartTestId="profile-radar-chart"
            />
            <ProfileStreakCard
              title={streakTitle}
              lead={streakLead}
              streakDays={view.streakDays}
              days={days.map((iso, index) => ({
                iso,
                label: intl.formatMessage({ id: WEEKDAY_IDS[index] }),
                done: studied.has(iso),
                today: iso === today,
              }))}
              testId="profile-streak-card"
            />
          </Stack>
        ) : (
          <ProfileAchievements
            title={intl.formatMessage({ id: "profile.achievementsShort" })}
            items={achievementItems}
            testId="profile-achievements"
          />
        )}
      </Stack>
    </AppShell>
  );
}
