"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormattedMessage } from "react-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Page } from "@/components/ui/page";
import { Progress } from "@/components/ui/progress";
import { Row } from "@/components/ui/row";
import { Stack } from "@/components/ui/stack";
import { SurveyPrompt } from "@/components/ui/survey-prompt";
import { SurveyStep } from "@/components/ui/survey-step";
import { useLearnEStore } from "@/lib/learn-e-store";
import type {
  SurveyGoal,
  SurveyLevel,
  SurveyMinutes,
  SurveyTopic,
} from "@/lib/learn-e-types";

const LEVELS: SurveyLevel[] = [
  "starter",
  "basic",
  "middle",
  "upper",
  "fluent",
];

const GOALS: SurveyGoal[] = ["talk", "work", "study", "travel", "other"];

const MINUTES: SurveyMinutes[] = [5, 15, 30, 60];

const TOPICS: SurveyTopic[] = [
  "travel",
  "work",
  "study",
  "health",
  "tech",
  "sport",
  "music",
  "film",
];

const PROMPTS = [
  "survey.prompt.level",
  "survey.prompt.goal",
  "survey.prompt.minutes",
  "survey.prompt.topics",
] as const;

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
      <SurveyStep step={step} />
      <Card look="survey">
        <SurveyPrompt>
          <FormattedMessage id={PROMPTS[step]} />
        </SurveyPrompt>
        {step === 0 ? (
          <Stack look="choices">
            {LEVELS.map((id) => (
              <Button
                key={id}
                variant="surveyOption"
                selected={state.survey.level === id}
                testId={`survey-level-${id}`}
                onClick={() => setLevel(id)}
              >
                <FormattedMessage id={`survey.level.${id}`} />
              </Button>
            ))}
          </Stack>
        ) : null}
        {step === 1 ? (
          <Stack look="choices">
            {GOALS.map((id) => (
              <Button
                key={id}
                variant="surveyOption"
                selected={state.survey.goal === id}
                testId={`survey-goal-${id}`}
                onClick={() => setGoal(id)}
              >
                <FormattedMessage id={`survey.goal.${id}`} />
              </Button>
            ))}
          </Stack>
        ) : null}
        {step === 2 ? (
          <Stack look="choices">
            {MINUTES.map((id) => (
              <Button
                key={id}
                variant="surveyOption"
                selected={state.survey.minutes === id}
                testId={`survey-minutes-${id}`}
                onClick={() => setMinutes(id)}
              >
                <FormattedMessage id="survey.minutes" values={{ count: id }} />
              </Button>
            ))}
          </Stack>
        ) : null}
        {step === 3 ? (
          <Stack look="choices">
            {TOPICS.map((id) => (
              <Button
                key={id}
                variant="surveyOption"
                selected={state.survey.topics.includes(id)}
                testId={`survey-topic-${id}`}
                onClick={() => toggleTopic(id)}
              >
                <FormattedMessage id={`survey.topic.${id}`} />
              </Button>
            ))}
          </Stack>
        ) : null}
        <Button
          variant="primary"
          atBottom
          testId="survey-next"
          disabled={!canContinue}
          onClick={goNext}
        >
          <FormattedMessage id={step === 3 ? "survey.done" : "common.continue"} />
        </Button>
      </Card>
    </Page>
  );
}
