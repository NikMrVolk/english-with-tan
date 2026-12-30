"use client";

import { AppShell } from "@/components/app-shell";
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

export default function ProfilePage() {
  const { state } = useLearnEStore();

  return (
    <AppShell>
      <div className="page-stack" data-testid="profile-screen">
        <h1 className="page-title">Профиль</h1>
        <section className="stub-card">
          <h2>Локальный прототип</h2>
          <p>Аккаунта нет. Ответы опроса хранятся только в этом браузере.</p>
        </section>
        <section className="stub-card">
          <h2>Ответы опроса</h2>
          <p>Уровень: {LEVEL_LABEL[state.survey.level ?? ""] ?? "—"}</p>
          <p>Цель: {GOAL_LABEL[state.survey.goal ?? ""] ?? "—"}</p>
          <p>Минуты в день: {state.survey.minutes ?? "—"}</p>
          <p>Темы: {state.survey.topics.length}</p>
        </section>
        <section className="stub-card">
          <h2>Баллы и серия</h2>
          <p>Появятся позже. Сейчас здесь пустая заглушка без очков.</p>
        </section>
      </div>
    </AppShell>
  );
}
