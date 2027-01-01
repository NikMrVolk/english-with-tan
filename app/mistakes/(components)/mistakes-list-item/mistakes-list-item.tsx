"use client";

import { useIntl } from "react-intl";
import { MistakesListItem as MistakesListItemView } from "@/components/ui/mistakes-list-item";
import type { LearnEMistake } from "@/lib/learn-e-mistakes-types";
import {
  mistakeKindMessageId,
  mistakeTitle,
} from "../mistakes-screen/mistakes-select";

export function MistakesListItem({
  mistake,
  relatedLabel,
  relatedHref,
  current,
  onSelect,
}: {
  mistake: LearnEMistake;
  relatedLabel: string;
  relatedHref: string;
  current: boolean;
  onSelect: (id: string) => void;
}) {
  const intl = useIntl();

  function selectMistake() {
    onSelect(mistake.id);
  }

  const actionLabel = current
    ? intl.formatMessage({ id: "mistakes.inRetry" })
    : intl.formatMessage({ id: "mistakes.repeat" });

  return (
    <MistakesListItemView
      kind={intl.formatMessage({ id: mistakeKindMessageId(mistake) })}
      title={mistakeTitle(mistake)}
      relatedHref={relatedHref}
      relatedLabel={relatedLabel}
      actionLabel={actionLabel}
      current={current}
      testId={`mistake-row-${mistake.id}`}
      linkTestId={`mistake-link-${mistake.id}`}
      actionTestId={`mistake-select-${mistake.id}`}
      onSelect={selectMistake}
    />
  );
}
