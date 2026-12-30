import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { findCourse } from "@/lib/courses";

async function CourseDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const course = findCourse(id);

  if (!course) {
    notFound();
  }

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
      </section>
    </div>
  );
}

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="learn-loading" data-testid="learn-loading">
            Загружаем Learn E.
          </div>
        }
      >
        <CourseDetail params={params} />
      </Suspense>
    </AppShell>
  );
}
