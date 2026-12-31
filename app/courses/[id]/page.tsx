import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { CourseDetail } from "./(components)/course-detail";
import "./lessons/lesson.css";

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
