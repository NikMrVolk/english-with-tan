import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./catalog-screen.module.css";

export function CatalogScreen({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.screen} data-look="catalog" {...markupTestId(testId)}>
      {children}
    </div>
  );
}
