"use client";

import { FormattedMessage } from "react-intl";
import { Typography } from "@/components/ui/typography";

export function LearnECardsSaveBanner({ visible }: { visible: boolean }) {
  if (!visible) {
    return null;
  }

  return (
    <Typography variant="bannerDanger" testId="cards-save-error" role="status">
      <FormattedMessage id="save.failed" />
    </Typography>
  );
}
