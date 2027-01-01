import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./page.module.css";

const LOOK_CLASS = {
  onboarding: styles.onboarding,
  auth: styles.auth,
  survey: styles.survey,
  lesson: styles.lesson,
  complete: styles.complete,
} as const;

export function Page({
  look,
  testId,
  children,
}: {
  look: keyof typeof LOOK_CLASS;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className={LOOK_CLASS[look]} data-look={look} {...markupTestId(testId)}>
      {children}
    </div>
  );
}
