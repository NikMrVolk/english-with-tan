"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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

const TITLES = [
  "Какой у тебя уровень?",
  "Зачем тебе английский?",
  "Сколько минут в день?",
  "Какие темы интересны?",
];

export default function SurveyPage() {
  const router = useRouter();
  const { state, setLevel, setGoal, setMinutes, toggleTopic, finishSurvey } =
    useLearnEStore();
  const [step, setStep] = useState(0);

  const canContinue =
    (step === 0 && Boolean(state.survey.level)) ||
    (step === 1 && Boolean(state.survey.goal)) ||
    (step === 2 && Boolean(state.survey.minutes)) ||
    (step === 3 && state.survey.topics.length > 0);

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
    <div className="survey-screen" data-testid="survey-screen">
      <div className="survey-top">
        <button
          type="button"
          className="survey-back"
          data-testid="survey-back"
          onClick={() => {
            if (step === 0) {
              router.replace("/signin");
              return;
            }
            setStep((current) => current - 1);
          }}
        >
          ←
        </button>
        <div className="survey-progress" aria-hidden="true">
          <span style={{ width: `${((step + 1) / 4) * 100}%` }} />
        </div>
      </div>
      <div className="survey-card">
        <p className="survey-lead">Шаг {step + 1} из 4</p>
        <h1>{TITLES[step]}</h1>
        {step === 0 ? (
          <div className="choice-list">
            {LEVELS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={
                  state.survey.level === item.id
                    ? "choice-chip is-selected"
                    : "choice-chip"
                }
                data-testid={`survey-level-${item.id}`}
                onClick={() => setLevel(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
        {step === 1 ? (
          <div className="choice-list">
            {GOALS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={
                  state.survey.goal === item.id
                    ? "choice-chip is-selected"
                    : "choice-chip"
                }
                data-testid={`survey-goal-${item.id}`}
                onClick={() => setGoal(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
        {step === 2 ? (
          <div className="choice-list">
            {MINUTES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={
                  state.survey.minutes === item.id
                    ? "choice-chip is-selected"
                    : "choice-chip"
                }
                data-testid={`survey-minutes-${item.id}`}
                onClick={() => setMinutes(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
        {step === 3 ? (
          <div className="topic-grid">
            {TOPICS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={
                  state.survey.topics.includes(item.id)
                    ? "choice-chip is-selected"
                    : "choice-chip"
                }
                data-testid={`survey-topic-${item.id}`}
                onClick={() => toggleTopic(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
        <button
          type="button"
          className="btn-primary"
          data-testid="survey-next"
          disabled={!canContinue}
          onClick={goNext}
        >
          {step === 3 ? "Готово" : "Продолжить"}
        </button>
      </div>
    </div>
  );
}
