import { markupTestId } from "../markup-test-id";

export function CreateDeckDraft({
  cards,
  testId,
}: {
  cards: { term: string; definition: string }[];
  testId?: string;
}) {
  return (
    <ul className="flex flex-col gap-2" {...markupTestId(testId)}>
      {cards.map((card, index) => (
        <li
          key={`${card.term}-${index}`}
          className="rounded-2xl bg-white px-3.5 py-3 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]"
        >
          <strong className="block">{card.term}</strong>
          <span className="text-muted">{card.definition}</span>
        </li>
      ))}
    </ul>
  );
}
