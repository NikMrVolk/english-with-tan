import { markupTestId } from "./markup-test-id";

export function Tabs({
  items,
  active,
  testId,
  onSelect,
}: {
  items: { id: string; label: string }[];
  active: string;
  testId?: string;
  onSelect?: (id: string) => void;
}) {
  return (
    <div className="tabs" role="tablist" {...markupTestId(testId)}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === active}
          className={item.id === active ? "tab is-active" : "tab"}
          onClick={onSelect ? () => onSelect(item.id) : undefined}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
