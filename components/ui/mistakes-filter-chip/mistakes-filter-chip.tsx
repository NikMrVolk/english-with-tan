import { Button } from "../button";

export function MistakesFilterChip({
  id,
  label,
  selected,
  testId,
  onSelect,
}: {
  id: string;
  label: string;
  selected: boolean;
  testId?: string;
  onSelect: (id: string) => void;
}) {
  function selectFilter() {
    onSelect(id);
  }

  return (
    <Button
      variant="chip"
      selected={selected}
      testId={testId}
      onClick={selectFilter}
    >
      {label}
    </Button>
  );
}
