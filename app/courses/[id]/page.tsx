import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { Loading } from "@/components/ui/loading";
import { CourseDetail } from "./(components)/course-detail/course-detail";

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
