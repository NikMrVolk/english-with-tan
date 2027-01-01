import type { FormEventHandler, ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./create-deck-form.module.css";

export function CreateDeckForm({
  onSubmit,
  testId,
  children,
}: {
  onSubmit: FormEventHandler<HTMLFormElement>;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <form className={styles.form} onSubmit={onSubmit} {...markupTestId(testId)}>
      {children}
    </form>
  );
}
