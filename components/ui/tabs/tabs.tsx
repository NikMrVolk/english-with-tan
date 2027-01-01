import { markupTestId } from "../markup-test-id";
import { cx } from "../cx";
import styles from "./tabs.module.css";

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
    <div className={styles.tabs} role="tablist" {...markupTestId(testId)}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === active}
          className={cx(styles.tab, item.id === active && styles.active)}
          onClick={onSelect ? () => onSelect(item.id) : undefined}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
