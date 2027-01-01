"use client";

import { useSyncExternalStore } from "react";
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

const LEVEL_LABEL: Record<string, string> = {
  starter: "Только начинаю",
  basic: "Знаю простые фразы",
  middle: "Могу поддержать разговор",
  upper: "Читаю и пишу уверенно",
  fluent: "Свободно пользуюсь языком",
};

const GOAL_LABEL: Record<string, string> = {
  talk: "Общение",
  work: "Работа",
  study: "Учёба",
  travel: "Поездки",
  other: "Другое",
};

export function ProfileScreen() {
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
  return (
    <AppShell>
      <Stack testId="profile-screen">
        <Typography as="h1" variant="title">
          Профиль
        </Typography>
        <LearnESaveBanner
          visible={profile.saveFailed}
          testId="profile-save-error"
          text="Браузер не сохранил учебный день. Серия не записана."
        />
        <Card look="stub" as="section">
          <Typography as="h2">Локальный прототип</Typography>
          <Typography>
            Аккаунта нет. Ответы опроса хранятся только в этом браузере.
          </Typography>
        </Card>
        <Card look="stub" as="section" testId="profile-progress">
          <Typography as="h2">Баллы и серия</Typography>
          <Typography testId="profile-points">Баллы: {view.points}</Typography>
          <Typography testId="profile-streak">
            Серия дней: {view.streakDays}
          </Typography>
          <Typography testId="profile-level">
            Уровень: {view.level.label}
          </Typography>
        </Card>
        <Card look="stub" as="section" testId="profile-radar">
          <Typography as="h2">Радар навыков</Typography>
          <SkillRadar axes={view.radar} testId="profile-radar-chart" />
          {view.radar.map((axis) => (
            <Stack key={axis.id} look="section">
              <Typography testId={`profile-axis-${axis.id}`}>
                {axis.label}: {axis.value}
              </Typography>
              <Progress value={axis.value} />
            </Stack>
          ))}
        </Card>
        <Card look="stub" as="section" testId="profile-achievements">
          <Typography as="h2">Достижения</Typography>
          {view.achievements.map((item) => (
            <Typography key={item.id} testId={`profile-achievement-${item.id}`}>
              {item.earned ? "Есть" : "Пока нет"}: {item.title}
            </Typography>
          ))}
        </Card>
        <Card look="stub" as="section">
          <Typography as="h2">Ответы опроса</Typography>
          <Typography>
            Уровень: {LEVEL_LABEL[state.survey.level ?? ""] ?? "—"}
          </Typography>
          <Typography>Цель: {GOAL_LABEL[state.survey.goal ?? ""] ?? "—"}</Typography>
          <Typography>Минуты в день: {state.survey.minutes ?? "—"}</Typography>
          <Typography>Темы: {state.survey.topics.length}</Typography>
        </Card>
      </Stack>
    </AppShell>
  );
}
