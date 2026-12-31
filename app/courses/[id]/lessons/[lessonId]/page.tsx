import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { LessonScreen } from "./(components)/lesson-screen";
import "../lesson.css";

export default function LessonPage({
  params,
}: {
  params: Promise<{ id: string; lessonId: string }>;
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
        <LessonScreen params={params} />
      </Suspense>
    </AppShell>
  );
}
