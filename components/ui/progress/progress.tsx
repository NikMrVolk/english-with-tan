import { cx } from "../cx";

const BAR_CLASS = "overflow-hidden rounded-full bg-track";

const LOOK_CLASS = {
  lesson: "h-2 flex-1",
  deck: "mt-auto h-1.5 w-full flex-none",
  catalog: "mt-1 h-1.5 w-full flex-none",
} as const;

export function Progress({
  value,
  look = "survey",
}: {
  value: number;
  look?: "survey" | keyof typeof LOOK_CLASS;
}) {
  const width = `${value}%`;

  if (look === "survey") {
    return (
      <div className="relative h-7 flex-1" aria-hidden="true">
        <span className="absolute inset-x-0 top-2.5 h-2 rounded-full bg-line" />
        <span
          className="absolute top-2.5 left-0 h-2 rounded-full bg-green"
          style={{ width }}
        />
        {value < 100 ? (
          <span className="absolute top-0 right-0 grid size-7 place-items-center rounded-full bg-line text-13 font-bold text-[#8a8793]">
            4
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cx(BAR_CLASS, LOOK_CLASS[look])} aria-hidden="true">
      <span className="block h-full bg-green" style={{ width }} />
    </div>
  );
}
