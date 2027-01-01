import { notFound } from "next/navigation";
import { findCourse } from "@/lib/courses";
import { findLesson } from "@/lib/learn-e-lessons";
import { LearnELessonPlayer } from "../learn-e-lesson-player";

export async function LessonScreen({
  params,
}: {
  params: Promise<{ id: string; lessonId: string }>;
}) {
  const { id, lessonId } = await params;
  const course = findCourse(id);
  const lesson = findLesson(id, lessonId);

  if (!course || !lesson) {
    notFound();
  }

  return <LearnELessonPlayer lesson={lesson} />;
}
