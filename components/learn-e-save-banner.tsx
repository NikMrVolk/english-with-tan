"use client";

import { useIntl } from "react-intl";
import { Typography } from "@/components/ui/typography";

export function LearnESaveBanner({
  visible,
  testId,
  text,
  look = "banner",
  atBottom,
}: {
  visible: boolean;
  testId: string;
  text?: string;
  look?: "banner" | "bannerDanger";
  atBottom?: boolean;
}) {
  const intl = useIntl();

  if (!visible) {
    return null;
  }

  return (
    <Typography variant={look} testId={testId} role="status" atBottom={atBottom}>
      {text ?? intl.formatMessage({ id: "save.failed" })}
    </Typography>
  );
}
