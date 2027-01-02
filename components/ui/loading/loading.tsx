"use client";

import type { ReactNode } from "react";
import { useIntl } from "react-intl";
import { markupTestId } from "../markup-test-id";

export function Loading({
  children,
}: {
  children?: ReactNode;
}) {
  const intl = useIntl();
  const content = children ?? intl.formatMessage({ id: "common.loading" });

  return (
    <div
      className="grid min-h-screen place-items-center text-muted"
      {...markupTestId("learn-loading")}
    >
      {content}
    </div>
  );
}
