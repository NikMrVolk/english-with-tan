import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import styles from "./catalog-list.module.css";

export function CatalogList({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.list} data-look="catalogList" {...markupTestId(testId)}>
      {children}
    </div>
  );
}
