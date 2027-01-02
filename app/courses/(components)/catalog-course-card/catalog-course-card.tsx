"use client";

import { FormattedMessage } from "react-intl";
import { CatalogCourseRow } from "@/components/ui/catalog-course-row";
import { Progress } from "@/components/ui/progress";
import { Typography } from "@/components/ui/typography";
import type { Course } from "@/lib/learn-e-types";
import { catalogProgressValue } from "../courses-screen/courses-select";

export function CatalogCourseCard({
  course,
  completed,
  total,
  showProgress,
}: {
  course: Course;
  completed: number;
  total: number;
  showProgress: boolean;
}) {
  return (
    <CatalogCourseRow
      href={`/courses/${course.id}`}
      testId={`course-${course.id}`}
      mark={course.title.trim().slice(0, 1).toUpperCase()}
    >
      <Typography as="h2" variant="rowTitle">
        {course.title}
      </Typography>
      <Typography variant="rowText">{course.summary}</Typography>
      <Typography variant="rowText">
        {course.level} ·{" "}
        <FormattedMessage
          id="course.lessonCountPlural"
          values={{ count: course.lessons }}
        />
      </Typography>
      {showProgress ? (
        <>
          <Typography variant="rowText" testId={`course-progress-${course.id}`}>
            <FormattedMessage
              id="courses.progress"
              values={{ completed, total }}
            />
          </Typography>
          <Progress
            value={catalogProgressValue(completed, total)}
            look="catalog"
          />
        </>
      ) : null}
    </CatalogCourseRow>
  );
}
