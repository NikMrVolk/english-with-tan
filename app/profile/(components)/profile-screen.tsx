"use client";

import { useSyncExternalStore } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { AppShell } from "@/components/app-shell";
import { LearnESaveBanner } from "@/components/learn-e-save-banner";
import { Card } from "@/components/ui/card";
import { Loading } from "@/components/ui/loading";
import { Progress } from "@/components/ui/progress";
import { SkillRadar } from "@/components/ui/skill-radar";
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
import {
  buildLearnEProfile,
  getLearnEProfileServerSnapshot,
  getLearnEProfileSnapshot,
  minskCalendarDate,
  subscribeLearnEProfile,
} from "@/lib/learn-e-profile";
import { useLearnEStore } from "@/lib/learn-e-store";

export function ProfileScreen() {
  const intl = useIntl();
  const { state } = useLearnEStore();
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

  if (!cards.ready || !lessonsReady) {
    return (
      <AppShell>
        <Loading />
      </AppShell>
    );
  }

  const view = buildLearnEProfile({
    lessons,
    cards: cards.state,
    studyDays: profile.state.studyDays,
    today: minskCalendarDate(),
  });
  const dash = intl.formatMessage({ id: "common.dash" });
  const surveyLevel = state.survey.level
    ? intl.formatMessage({ id: `survey.level.${state.survey.level}` })
    : dash;
  const surveyGoal = state.survey.goal
    ? intl.formatMessage({ id: `survey.goal.${state.survey.goal}` })
    : dash;
  const radarAxes = view.radar.map((axis) => ({
    ...axis,
    label: intl.formatMessage({ id: `profile.axis.${axis.id}` }),
  }));

  return (
    <AppShell>
      <Stack testId="profile-screen">
        <Typography as="h1" variant="title">
          <FormattedMessage id="nav.profile" />
        </Typography>
        <LearnESaveBanner
          visible={profile.saveFailed}
          testId="profile-save-error"
          text={intl.formatMessage({ id: "save.dayFailed" })}
        />
        <Card look="stub" as="section">
          <Typography as="h2">
            <FormattedMessage id="profile.prototype" />
          </Typography>
          <Typography>
            <FormattedMessage id="profile.prototypeText" />
          </Typography>
        </Card>
        <Card look="stub" as="section" testId="profile-progress">
          <Typography as="h2">
            <FormattedMessage id="profile.pointsTitle" />
          </Typography>
          <Typography testId="profile-points">
            <FormattedMessage
              id="profile.points"
              values={{ points: view.points }}
            />
          </Typography>
          <Typography testId="profile-streak">
            <FormattedMessage
              id="profile.streak"
              values={{ days: view.streakDays }}
            />
          </Typography>
          <Typography testId="profile-level">
            <FormattedMessage
              id="profile.level"
              values={{
                level: intl.formatMessage({
                  id: `profile.levelName.${view.level.id}`,
                }),
              }}
            />
          </Typography>
        </Card>
        <Card look="stub" as="section" testId="profile-radar">
          <Typography as="h2">
            <FormattedMessage id="profile.radar" />
          </Typography>
          <SkillRadar axes={radarAxes} testId="profile-radar-chart" />
          {radarAxes.map((axis) => (
            <Stack key={axis.id} look="section">
              <Typography testId={`profile-axis-${axis.id}`}>
                <FormattedMessage
                  id="profile.axis"
                  values={{ label: axis.label, value: axis.value }}
                />
              </Typography>
              <Progress value={axis.value} />
            </Stack>
          ))}
        </Card>
        <Card look="stub" as="section" testId="profile-achievements">
          <Typography as="h2">
            <FormattedMessage id="profile.achievements" />
          </Typography>
          {view.achievements.map((item) => (
            <Typography key={item.id} testId={`profile-achievement-${item.id}`}>
              <FormattedMessage
                id="profile.achievement"
                values={{
                  status: intl.formatMessage({
                    id: item.earned ? "profile.earned" : "profile.notEarned",
                  }),
                  title: intl.formatMessage({
                    id: `profile.achievement.${item.id}`,
                  }),
                }}
              />
            </Typography>
          ))}
        </Card>
        <Card look="stub" as="section">
          <Typography as="h2">
            <FormattedMessage id="profile.survey" />
          </Typography>
          <Typography>
            <FormattedMessage
              id="profile.surveyLevel"
              values={{ level: surveyLevel }}
            />
          </Typography>
          <Typography>
            <FormattedMessage id="profile.goal" values={{ goal: surveyGoal }} />
          </Typography>
          <Typography>
            <FormattedMessage
              id="profile.minutes"
              values={{ minutes: state.survey.minutes ?? dash }}
            />
          </Typography>
          <Typography>
            <FormattedMessage
              id="profile.topics"
              values={{ count: state.survey.topics.length }}
            />
          </Typography>
        </Card>
      </Stack>
    </AppShell>
  );
}
