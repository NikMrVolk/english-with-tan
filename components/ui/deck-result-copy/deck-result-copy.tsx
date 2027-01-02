import type { ReactNode } from "react";
import { Typography } from "../typography";

export function DeckResultCopy({
  kicker,
  title,
}: {
  kicker: ReactNode;
  title: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <Typography variant="note">{kicker}</Typography>
      <h1 className="text-26 tracking-tight">{title}</h1>
    </div>
  );
}
