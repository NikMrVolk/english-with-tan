import { FormattedMessage } from "react-intl";
import { AppLink } from "@/components/ui/app-link";

export function LessonBack({ courseId }: { courseId: string }) {
  return (
    <AppLink
      href={`/courses/${courseId}`}
      variant="back"
      testId="lesson-back"
    >
      <FormattedMessage id="lesson.back" />
    </AppLink>
  );
}
