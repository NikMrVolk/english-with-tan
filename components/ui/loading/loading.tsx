import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./loading.module.css";

export function Loading({
  children = "Загружаем Learn E.",
}: {
  children?: ReactNode;
}) {
  return (
    <div className={styles.loading} {...markupTestId("learn-loading")}>
      {children}
    </div>
  );
}
