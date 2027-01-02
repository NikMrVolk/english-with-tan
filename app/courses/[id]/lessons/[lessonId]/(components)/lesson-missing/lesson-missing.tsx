import { FormattedMessage } from "react-intl";
import { AppLink } from "@/components/ui/app-link";
import { Page } from "@/components/ui/page";
import { Typography } from "@/components/ui/typography";

export function LessonMissing() {
  return (
    <Page look="lesson" testId="lesson-complete">
      <Typography as="h1" variant="title">
        <FormattedMessage id="lesson.completed" />
      </Typography>
      <AppLink
        href="/courses"
        variant="primary"
        atBottom
        testId="lesson-back-catalog"
      >
        <FormattedMessage id="lesson.toCatalog" />
      </AppLink>
    </Page>
  );
}
