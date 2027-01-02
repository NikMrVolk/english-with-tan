import type { ReactNode } from "react";
import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";

export function ResultCount({
  label,
  value,
  testId,
}: {
  label: ReactNode;
  value: number;
  testId?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <Typography variant="hint">{label}</Typography>
      <Typography>
        <strong className="block text-28" {...markupTestId(testId)}>
          {value}
        </strong>
      </Typography>
    </div>
  );
}
