import { AppLink } from "../app-link";
import { Button } from "../button";
import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";
import styles from "./mistakes-list-item.module.css";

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
    <article className={styles.row} {...markupTestId(testId)}>
      <Typography variant="kicker">{kind}</Typography>
      <Typography as="h2">{title}</Typography>
      <AppLink href={relatedHref} variant="text" testId={linkTestId}>
        {relatedLabel}
      </AppLink>
      <Button variant={actionVariant} testId={actionTestId} onClick={onSelect}>
        {actionLabel}
      </Button>
    </article>
  );
}
