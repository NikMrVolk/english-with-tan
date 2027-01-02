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
  return (
    <textarea
      className="min-h-22 w-full rounded-2xl border-none bg-white px-4 py-3 text-base text-foreground [box-shadow:0_8px_24px_rgba(37,37,37,0.06)] placeholder:text-[#9b99a3]"
      value={value}
      {...markupTestId(testId)}
      onChange={onChange}
    />
  );
}
