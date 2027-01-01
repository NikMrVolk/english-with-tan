import type { ChangeEventHandler } from "react";
import { markupTestId } from "../markup-test-id";

export function Textarea({
  value,
  testId,
  onChange,
}: {
  value?: string;
  testId?: string;
  onChange?: ChangeEventHandler<HTMLTextAreaElement>;
}) {
  return <textarea value={value} {...markupTestId(testId)} onChange={onChange} />;
}
