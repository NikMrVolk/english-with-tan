import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CourseTop({
  title,
  back,
  about,
  testId,
}: {
  title: string;
  back: ReactNode;
  about: ReactNode;
  testId?: string;
}) {
  return (
    <div className="flex items-center gap-3" {...markupTestId(testId)}>
      <div className="flex-none">{back}</div>
      <h1 className="flex-1 text-center text-22 tracking-tighter">{title}</h1>
      <div className="flex-none">{about}</div>
    </div>
  );
}
