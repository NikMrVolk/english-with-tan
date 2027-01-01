"use client";

import { FormattedMessage } from "react-intl";
import { AppLink } from "@/components/ui/app-link";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import type { SurveyGoal, SurveyMinutes } from "@/lib/learn-e-types";
import { homeGoalMessageId } from "../home-screen/home-select";

export function HomeHero({
  goal,
  minutes,
}: {
  goal: SurveyGoal | null;
  minutes: SurveyMinutes | null;
}) {
  return (
    <Stack look="hero">
      <Typography as="h1" variant="title">
        <FormattedMessage id={homeGoalMessageId(goal)} />
      </Typography>
      {minutes ? (
        <Typography variant="lead">
          <FormattedMessage id="home.leadMinutes" values={{ minutes }} />
        </Typography>
      ) : (
        <Typography variant="lead">
          <FormattedMessage id="home.leadContinue" />
        </Typography>
      )}
      <AppLink href="/courses" variant="textStart" testId="home-open-catalog">
        <FormattedMessage id="home.catalogLink" />
      </AppLink>
    </Stack>
  );
}
