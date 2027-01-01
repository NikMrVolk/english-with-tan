"use client";

import { useIntl } from "react-intl";
import { Typography } from "@/components/ui/typography";

export function LearnESaveBanner({
  visible,
  testId,
  text,
}: {
  visible: boolean;
  testId: string;
  text?: string;
}) {
  const intl = useIntl();

  if (!visible) {
    return null;
  }

  return (
    <Typography variant="banner" testId={testId} role="status">
      {text ?? intl.formatMessage({ id: "save.failed" })}
    </Typography>
  );
}
