"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  emptyLearnEState,
  isSurveyComplete,
  loadLearnEState,
  saveLearnEState,
} from "./learn-e-storage";
import type {
  LearnEState,
  SurveyGoal,
  SurveyLevel,
  SurveyMinutes,
  SurveyTopic,
} from "./learn-e-types";

type LearnEStoreValue = {
  ready: boolean;
  state: LearnEState;
  finishOnboarding: () => void;
  setLevel: (level: SurveyLevel) => void;
  setGoal: (goal: SurveyGoal) => void;
  setMinutes: (minutes: SurveyMinutes) => void;
  toggleTopic: (topic: SurveyTopic) => void;
  finishSurvey: () => boolean;
};

const LearnEStoreContext = createContext<LearnEStoreValue | null>(null);
const SERVER_STATE = emptyLearnEState();
const listeners = new Set<() => void>();

let snapshot: LearnEState = SERVER_STATE;
let hydrated = false;

function emit(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function hydrateClientState(): LearnEState {
  if (!hydrated) {
    snapshot = loadLearnEState();
    hydrated = true;
  }
  return snapshot;
}

function getSnapshot(): LearnEState {
  return hydrateClientState();
}

function getServerSnapshot(): LearnEState {
  return SERVER_STATE;
}

function subscribeReady(): () => void {
  return () => {};
}

function getReadySnapshot(): boolean {
  hydrateClientState();
  return true;
}

function getReadyServerSnapshot(): boolean {
  return false;
}

function publish(next: LearnEState): void {
  snapshot = next;
  saveLearnEState(next);
  emit();
}

export function LearnEStoreProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = useSyncExternalStore(
    subscribeReady,
    getReadySnapshot,
    getReadyServerSnapshot,
  );

  const finishOnboarding = useCallback(() => {
    publish({ ...hydrateClientState(), onboardingDone: true });
  }, []);

  const setLevel = useCallback((level: SurveyLevel) => {
    const current = hydrateClientState();
    publish({ ...current, survey: { ...current.survey, level } });
  }, []);

  const setGoal = useCallback((goal: SurveyGoal) => {
    const current = hydrateClientState();
    publish({ ...current, survey: { ...current.survey, goal } });
  }, []);

  const setMinutes = useCallback((minutes: SurveyMinutes) => {
    const current = hydrateClientState();
    publish({ ...current, survey: { ...current.survey, minutes } });
  }, []);

  const toggleTopic = useCallback((topic: SurveyTopic) => {
    const current = hydrateClientState();
    const topics = current.survey.topics.includes(topic)
      ? current.survey.topics.filter((item) => item !== topic)
      : [...current.survey.topics, topic];
    publish({ ...current, survey: { ...current.survey, topics } });
  }, []);

  const finishSurvey = useCallback(() => {
    const current = hydrateClientState();
    if (!isSurveyComplete(current.survey)) {
      return false;
    }
    publish({ ...current, surveyDone: true });
    return true;
  }, []);

  const value = useMemo(
    () => ({
      ready,
      state,
      finishOnboarding,
      setLevel,
      setGoal,
      setMinutes,
      toggleTopic,
      finishSurvey,
    }),
    [
      ready,
      state,
      finishOnboarding,
      setLevel,
      setGoal,
      setMinutes,
      toggleTopic,
      finishSurvey,
    ],
  );

  return (
    <LearnEStoreContext.Provider value={value}>
      {children}
    </LearnEStoreContext.Provider>
  );
}

export function useLearnEStore(): LearnEStoreValue {
  const value = useContext(LearnEStoreContext);
  if (!value) {
    throw new Error("useLearnEStore must be used within LearnEStoreProvider");
  }
  return value;
}
