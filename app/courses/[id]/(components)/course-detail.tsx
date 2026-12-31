import Link from "next/link";
import { notFound } from "next/navigation";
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
    <div className="page-stack" data-testid="course-detail-screen">
      <Link href="/courses" className="text-link" data-testid="course-back">
        К каталогу
      </Link>
      <h1 className="page-title">{course.title}</h1>
      <section className="course-card">
        <p className="course-meta">Уровень: {course.level}</p>
        <p>{course.summary}</p>
        <p className="course-meta">Уроков: {course.lessons}</p>
        {lessonCount > 0 ? (
          <p className="course-meta">Можно начать урок с этой страницы.</p>
        ) : null}
      </section>
      <CourseLessonList courseId={course.id} />
    </div>
  );
}
