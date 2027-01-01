"use client";

import type { ReactNode } from "react";
import { useIntl } from "react-intl";
import { markupTestId } from "../markup-test-id";
import styles from "./loading.module.css";

export function Loading({
  children,
}: {
  children?: ReactNode;
}) {
  const intl = useIntl();
  const content = children ?? intl.formatMessage({ id: "common.loading" });

  return (
    <div className={styles.loading} {...markupTestId("learn-loading")}>
      {content}
    </div>
  );
}
