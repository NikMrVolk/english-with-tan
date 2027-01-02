import { markupTestId } from "../markup-test-id";
import { MistakesFilterChip } from "../mistakes-filter-chip";

export function MistakesFilters({
  items,
  active,
  onSelect,
  testId,
}: {
  items: { id: string; label: string; testId?: string }[];
  active: string;
  onSelect: (id: string) => void;
  testId?: string;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" {...markupTestId(testId)}>
      {items.map((item) => (
        <MistakesFilterChip
          key={item.id}
          id={item.id}
          label={item.label}
          selected={item.id === active}
          testId={item.testId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
