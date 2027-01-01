"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Page } from "@/components/ui/page";
import { Progress } from "@/components/ui/progress";
import { Row } from "@/components/ui/row";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import { useLearnEStore } from "@/lib/learn-e-store";
import type {
  SurveyGoal,
  SurveyLevel,
  SurveyMinutes,
  SurveyTopic,
} from "@/lib/learn-e-types";

const LEVELS: { id: SurveyLevel; label: string }[] = [
  { id: "starter", label: "Только начинаю" },
  { id: "basic", label: "Знаю простые фразы" },
  { id: "middle", label: "Могу поддержать разговор" },
  { id: "upper", label: "Читаю и пишу уверенно" },
  { id: "fluent", label: "Свободно пользуюсь языком" },
];

const GOALS: { id: SurveyGoal; label: string }[] = [
  { id: "talk", label: "Общение" },
  { id: "work", label: "Работа" },
  { id: "study", label: "Учёба" },
  { id: "travel", label: "Поездки" },
  { id: "other", label: "Другое" },
];

const MINUTES: { id: SurveyMinutes; label: string }[] = [
  { id: 5, label: "5 минут в день" },
  { id: 15, label: "15 минут в день" },
  { id: 30, label: "30 минут в день" },
  { id: 60, label: "60 минут в день" },
];

const TOPICS: { id: SurveyTopic; label: string }[] = [
  { id: "travel", label: "Поездки" },
  { id: "work", label: "Работа" },
  { id: "study", label: "Учёба" },
  { id: "health", label: "Здоровье" },
  { id: "tech", label: "Технологии" },
  { id: "sport", label: "Спорт" },
  { id: "music", label: "Музыка" },
  { id: "film", label: "Кино" },
];

const PROMPTS = [
  "С какого уровня тебе удобно начать?",
  "Зачем тебе английский сейчас?",
  "Сколько минут в день готов заниматься?",
  "Какие темы хочешь учить в первую очередь? Можно выбрать несколько.",
];

export function SurveyScreen() {
  const router = useRouter();
  const { state, setLevel, setGoal, setMinutes, toggleTopic, finishSurvey } =
    useLearnEStore();
  const [step, setStep] = useState(0);

  const canContinue =
    (step === 0 && Boolean(state.survey.level)) ||
    (step === 1 && Boolean(state.survey.goal)) ||
    (step === 2 && Boolean(state.survey.minutes)) ||
    (step === 3 && state.survey.topics.length > 0);

  function goBack() {
    if (step === 0) {
      router.replace("/signin");
      return;
    }
    setStep((current) => current - 1);
  }

  function goNext() {
    if (!canContinue) {
      return;
    }
    if (step < 3) {
      setStep((current) => current + 1);
      return;
    }
    if (finishSurvey()) {
      router.replace("/home");
    }
  }

  return (
    <Page look="survey" testId="survey-screen">
      <Row look="survey">
        <Button variant="back" testId="survey-back" onClick={goBack}>
          ‹
        </Button>
        <Progress value={((step + 1) / 4) * 100} />
      </Row>
      <Card look="survey">
        <Typography variant="surveyLead">{step + 1}</Typography>
        <Typography as="h1">{PROMPTS[step]}</Typography>
        {step === 0 ? (
          <Stack look="choices">
            {LEVELS.map((item) => (
              <Button
                key={item.id}
                variant="chip"
                selected={state.survey.level === item.id}
                testId={`survey-level-${item.id}`}
                onClick={() => setLevel(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
        ) : null}
        {step === 1 ? (
          <Stack look="choices">
            {GOALS.map((item) => (
              <Button
                key={item.id}
                variant="chip"
                selected={state.survey.goal === item.id}
                testId={`survey-goal-${item.id}`}
                onClick={() => setGoal(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
        ) : null}
        {step === 2 ? (
          <Stack look="choices">
            {MINUTES.map((item) => (
              <Button
                key={item.id}
                variant="chip"
                selected={state.survey.minutes === item.id}
                testId={`survey-minutes-${item.id}`}
                onClick={() => setMinutes(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
        ) : null}
        {step === 3 ? (
          <Stack look="choices">
            {TOPICS.map((item) => (
              <Button
                key={item.id}
                variant="chip"
                selected={state.survey.topics.includes(item.id)}
                testId={`survey-topic-${item.id}`}
                onClick={() => toggleTopic(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
        ) : null}
        <Button
          variant="primary"
          testId="survey-next"
          disabled={!canContinue}
          onClick={goNext}
        >
          {step === 3 ? "Готово" : "Продолжить"}
        </Button>
      </Card>
    </Page>
  );
}
