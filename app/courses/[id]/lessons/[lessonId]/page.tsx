import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { Loading } from "@/components/ui/loading";
import { LessonScreen } from "./(components)/lesson-screen";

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
