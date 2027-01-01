import type { ReactNode } from "react";
import styles from "./row.module.css";

const LOOK_CLASS = {
  onboarding: styles.onboarding,
  toolbar: styles.toolbar,
  cards: styles.cards,
  survey: styles.survey,
  lesson: styles.lesson,
} as const;

export function Row({
  look,
  children,
}: {
  look: keyof typeof LOOK_CLASS;
  children: ReactNode;
}) {
  return (
    <div className={LOOK_CLASS[look]} data-look={look}>
      {children}
    </div>
  );
}
