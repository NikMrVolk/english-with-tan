export type LearnEProfileState = {
  studyDays: string[];
};

export type LearnEProfileSnapshot = {
  state: LearnEProfileState;
  saveFailed: boolean;
};

export type LearnEProfileLevel = {
  id: string;
  label: string;
  minPoints: number;
};

export type LearnESkillAxis = {
  id: "cards" | "translation" | "assemble" | "voice";
  label: string;
  value: number;
};

export type LearnEAchievement = {
  id: string;
  title: string;
  earned: boolean;
};

export type LearnEProfileView = {
  points: number;
  streakDays: number;
  level: LearnEProfileLevel;
  radar: LearnESkillAxis[];
  achievements: LearnEAchievement[];
};
