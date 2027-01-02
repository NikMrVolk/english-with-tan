import { cx } from "../cx";

const POSITION_CLASS = [
  "left-[calc(68px+(100%-84px)*0.18)] -translate-x-1/2",
  "left-[calc(68px+(100%-84px)*0.46)] -translate-x-1/2",
  "left-[calc(68px+(100%-84px)*0.74)] -translate-x-1/2",
  "right-4",
] as const;

export function SurveyStep({ step }: { step: number }) {
  return (
    <p
      className={cx(
        "absolute top-5.5 z-1 grid size-7 place-items-center rounded-full bg-green text-13 leading-none font-bold text-white desktop:top-9.5",
        POSITION_CLASS[step],
      )}
    >
      {step + 1}
    </p>
  );
}
