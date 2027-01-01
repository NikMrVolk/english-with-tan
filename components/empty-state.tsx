import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <Card look="empty" testId="empty-state">
      <Typography as="h2">{title}</Typography>
      <Typography>{text}</Typography>
      {action}
    </Card>
  );
}
