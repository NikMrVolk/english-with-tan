"use client";

import { FormattedMessage } from "react-intl";
import { CourseAbout as CourseAboutView } from "@/components/ui/course-about";
import { Typography } from "@/components/ui/typography";

export function CourseAbout({
  summary,
  level,
  lessonCount,
}: {
  summary: string;
  level: string;
  lessonCount: number;
}) {
  return (
    <CourseAboutView testId="course-about">
      <Typography as="h2">
        <FormattedMessage id="course.aboutTitle" />
      </Typography>
      <Typography>{summary}</Typography>
      <Typography variant="meta">
        <FormattedMessage id="course.level" values={{ level }} />
      </Typography>
      <Typography variant="meta">
        <FormattedMessage
          id="course.aboutSkills"
          values={{ count: lessonCount }}
        />
      </Typography>
      <Typography variant="meta">
        <FormattedMessage id="course.aboutProgress" />
      </Typography>
    </CourseAboutView>
  );
}
