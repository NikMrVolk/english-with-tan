import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";

export function EmptyState({
  title,
  text,
  action,
  titleVariant,
}: {
  title: string;
  text: string;
  action?: ReactNode;
  titleVariant?: "sectionHeading";
}) {
  return (
    <Card look="empty" testId="empty-state">
      <Typography as="h2" variant={titleVariant}>
        {title}
      </Typography>
      <Typography variant="lead">{text}</Typography>
      {action}
    </Card>
  );
}
