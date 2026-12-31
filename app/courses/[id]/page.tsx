import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { Loading } from "@/components/ui";
import { CourseDetail } from "./(components)/course-detail";
import "./lessons/lesson.css";

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AppShell>
      <Suspense fallback={<Loading />}>
        <CourseDetail params={params} />
      </Suspense>
    </AppShell>
  );
}
