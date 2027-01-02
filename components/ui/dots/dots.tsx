import { cx } from "../cx";

export function Dots({ count, active }: { count: number; active: number }) {
  return (
    <div
      className="mt-2 mb-1 flex min-h-2 items-center justify-center gap-2"
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={cx(
            "h-2 rounded-full",
            index === active ? "w-9 bg-green" : "w-2 bg-[#d5d5d8]",
          )}
        />
      ))}
    </div>
  );
}
