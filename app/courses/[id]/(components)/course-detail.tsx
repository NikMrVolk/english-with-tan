import { notFound } from "next/navigation";
import { AppLink } from "@/components/ui/app-link";
import { Card } from "@/components/ui/card";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import { findCourse } from "@/lib/courses";
import { lessonsForCourse } from "@/lib/learn-e-lessons";
import { CourseLessonList } from "./course-lesson-list";

export async function CourseDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const course = findCourse(id);

  if (!course) {
    notFound();
  }

  const lessonCount = lessonsForCourse(course.id).length;

  return (
    <Stack testId="course-detail-screen">
      <AppLink href="/courses" variant="text" testId="course-back">
        К каталогу
      </AppLink>
      <Typography as="h1" variant="title">
        {course.title}
      </Typography>
      <Card look="course" as="section">
        <Typography variant="meta">Уровень: {course.level}</Typography>
        <Typography>{course.summary}</Typography>
        <Typography variant="meta">Уроков: {course.lessons}</Typography>
        {lessonCount > 0 ? (
          <Typography variant="meta">
            Можно начать урок с этой страницы.
          </Typography>
        ) : null}
      </Card>
      <CourseLessonList courseId={course.id} />
    </Stack>
  );
}
