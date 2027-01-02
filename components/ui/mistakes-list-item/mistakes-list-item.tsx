import { AppLink } from "../app-link";
import { Button } from "../button";
import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";

export function MistakesListItem({
  kind,
  title,
  relatedHref,
  relatedLabel,
  actionLabel,
  current,
  testId,
  linkTestId,
  actionTestId,
  onSelect,
}: {
  kind: string;
  title: string;
  relatedHref: string;
  relatedLabel: string;
  actionLabel: string;
  current: boolean;
  testId?: string;
  linkTestId?: string;
  actionTestId?: string;
  onSelect: () => void;
}) {
  const actionVariant = current ? "primary" : "secondary";

  return (
    <article
      className="flex min-h-26 flex-col items-start gap-1.5 rounded-19 bg-card px-4 py-3.5 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]"
      {...markupTestId(testId)}
    >
      <Typography variant="kicker">{kind}</Typography>
      <Typography as="h2" variant="rowTitle">
        {title}
      </Typography>
      <AppLink href={relatedHref} variant="textMuted" testId={linkTestId}>
        {relatedLabel}
      </AppLink>
      <Button
        variant={actionVariant}
        size="compact"
        testId={actionTestId}
        onClick={onSelect}
      >
        {actionLabel}
      </Button>
    </article>
  );
}
