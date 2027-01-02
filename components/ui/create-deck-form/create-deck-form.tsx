import type { FormEventHandler, ReactNode } from "react";
import { markupTestId } from "../markup-test-id";

export function CreateDeckForm({
  onSubmit,
  testId,
  children,
}: {
  onSubmit: FormEventHandler<HTMLFormElement>;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={onSubmit}
      {...markupTestId(testId)}
    >
      {children}
    </form>
  );
}
