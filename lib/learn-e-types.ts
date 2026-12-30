export type SurveyLevel =
  | "starter"
  | "basic"
  | "middle"
  | "upper"
  | "fluent";

export type SurveyGoal = "talk" | "work" | "study" | "travel" | "other";

export type SurveyMinutes = 5 | 15 | 30 | 60;

export type SurveyTopic =
  | "travel"
  | "work"
  | "study"
  | "health"
  | "tech"
  | "sport"
  | "music"
  | "film";

export type SurveyAnswers = {
  level: SurveyLevel | null;
  goal: SurveyGoal | null;
  minutes: SurveyMinutes | null;
  topics: SurveyTopic[];
};

export type LearnEState = {
  onboardingDone: boolean;
  surveyDone: boolean;
  survey: SurveyAnswers;
};

export type Course = {
  id: string;
  title: string;
  summary: string;
  level: string;
  lessons: number;
  topic: SurveyTopic;
};
