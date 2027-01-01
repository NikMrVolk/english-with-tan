import { markupTestId } from "../markup-test-id";
import styles from "./create-deck-draft.module.css";

export function CreateDeckDraft({
  cards,
  testId,
}: {
  cards: { term: string; definition: string }[];
  testId?: string;
}) {
  return (
    <ul className={styles.list} {...markupTestId(testId)}>
      {cards.map((card, index) => (
        <li key={`${card.term}-${index}`}>
          <strong>{card.term}</strong>
          <span>{card.definition}</span>
        </li>
      ))}
    </ul>
  );
}
