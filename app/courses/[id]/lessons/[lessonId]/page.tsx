import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { Loading } from "@/components/ui";
import { LessonScreen } from "./(components)/lesson-screen";
import "../lesson.css";

export default function LessonPage({
  params,
}: {
  params: Promise<{ id: string; lessonId: string }>;
}) {
  return (
    <AppShell>
      <Suspense fallback={<Loading />}>
        <LessonScreen params={params} />
      </Suspense>
    </AppShell>
  );
}
