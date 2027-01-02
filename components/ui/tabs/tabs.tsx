import { markupTestId } from "../markup-test-id";
import { cx } from "../cx";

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
    <div
      className="flex gap-2 border-b border-line"
      role="tablist"
      {...markupTestId(testId)}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === active}
          className={cx(
            "min-h-11 flex-1 cursor-pointer border-none bg-transparent text-sm",
            item.id === active
              ? "font-semibold text-green shadow-[inset_0_-2px_0_var(--color-green)]"
              : "font-medium text-[#b9b9b9]",
          )}
          onClick={onSelect ? () => onSelect(item.id) : undefined}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
