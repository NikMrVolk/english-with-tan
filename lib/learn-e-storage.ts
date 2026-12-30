import type {
  LearnEState,
  SurveyAnswers,
  SurveyGoal,
  SurveyLevel,
  SurveyMinutes,
  SurveyTopic,
} from "./learn-e-types";

export const LEARN_E_STORAGE_KEY = "learn-e:v1";

const LEVELS: SurveyLevel[] = ["starter", "basic", "middle", "upper", "fluent"];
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

export function emptySurvey(): SurveyAnswers {
  return {
    level: null,
    goal: null,
    minutes: null,
    topics: [],
  };
}

export function emptyLearnEState(): LearnEState {
  return {
    onboardingDone: false,
    surveyDone: false,
    survey: emptySurvey(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readLevel(value: unknown): SurveyLevel | null {
  return LEVELS.includes(value as SurveyLevel) ? (value as SurveyLevel) : null;
}

function readGoal(value: unknown): SurveyGoal | null {
  return GOALS.includes(value as SurveyGoal) ? (value as SurveyGoal) : null;
}

function readMinutes(value: unknown): SurveyMinutes | null {
  return MINUTES.includes(value as SurveyMinutes)
    ? (value as SurveyMinutes)
    : null;
}

function readTopics(value: unknown): SurveyTopic[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is SurveyTopic =>
    TOPICS.includes(item as SurveyTopic),
  );
}

export function isSurveyComplete(survey: SurveyAnswers): boolean {
  return Boolean(
    survey.level && survey.goal && survey.minutes && survey.topics.length > 0,
  );
}

export function loadLearnEState(): LearnEState {
  if (typeof window === "undefined") {
    return emptyLearnEState();
  }

  const raw = window.localStorage.getItem(LEARN_E_STORAGE_KEY);
  if (!raw) {
    return emptyLearnEState();
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) {
      return emptyLearnEState();
    }

    const surveyRaw = isRecord(parsed.survey) ? parsed.survey : {};
    const survey: SurveyAnswers = {
      level: readLevel(surveyRaw.level),
      goal: readGoal(surveyRaw.goal),
      minutes: readMinutes(surveyRaw.minutes),
      topics: readTopics(surveyRaw.topics),
    };

    return {
      onboardingDone: parsed.onboardingDone === true,
      surveyDone: parsed.surveyDone === true && isSurveyComplete(survey),
      survey,
    };
  } catch {
    return emptyLearnEState();
  }
}

export function saveLearnEState(state: LearnEState): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(LEARN_E_STORAGE_KEY, JSON.stringify(state));
}
