"use client";

import { AppShell } from "@/components/app-shell";
import { Card, Stack, Typography } from "@/components/ui";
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

  return (
    <AppShell>
      <Stack testId="profile-screen">
        <Typography as="h1" variant="title">
          Профиль
        </Typography>
        <Card look="stub" as="section">
          <Typography as="h2">Локальный прототип</Typography>
          <Typography>
            Аккаунта нет. Ответы опроса хранятся только в этом браузере.
          </Typography>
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
        <Card look="stub" as="section">
          <Typography as="h2">Баллы и серия</Typography>
          <Typography>
            Появятся позже. Сейчас здесь пустая заглушка без очков.
          </Typography>
        </Card>
      </Stack>
    </AppShell>
  );
}
