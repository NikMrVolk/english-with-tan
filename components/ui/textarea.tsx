import type { ChangeEventHandler } from "react";

export function Textarea({
  value,
  testId,
  onChange,
}: {
  value?: string;
  testId?: string;
  onChange?: ChangeEventHandler<HTMLTextAreaElement>;
}) {
  return <textarea value={value} data-testid={testId} onChange={onChange} />;
}
