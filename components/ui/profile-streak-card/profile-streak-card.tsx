import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";

type ProfileWeekDay = {
  iso: string;
  label: string;
  done: boolean;
  today: boolean;
};

export function ProfileStreakCard({
  title,
  lead,
  streakDays,
  days,
  testId,
}: {
  title: string;
  lead: string;
  streakDays: number;
  days: ProfileWeekDay[];
  testId?: string;
}) {
  return (
    <section
      className="flex flex-col gap-3 rounded-19 bg-card p-4.5 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]"
      {...markupTestId(testId)}
    >
      <Typography as="h2" variant="sectionTitle">
        {title}
      </Typography>
      <Typography variant="lead">{lead}</Typography>
      <div className="flex items-center justify-center gap-2.5">
        <span
          className="grid size-10 place-items-center rounded-full bg-[#c9fbde] text-green-dark"
          aria-hidden="true"
        >
          ●
        </span>
        <p className="text-28 font-bold">{streakDays}</p>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => (
          <div
            key={day.iso}
            className={cx(
              "flex flex-col items-center gap-1.5",
              day.done ? "font-semibold text-[#00bd4f]" : "text-[#908e8e]",
            )}
            aria-current={day.today ? "date" : undefined}
            {...markupTestId(`profile-day-${day.iso}`)}
          >
            <span
              className={cx(
                "grid size-6 place-items-center",
                day.today && "rounded-full outline-2 outline-green",
              )}
              aria-hidden="true"
            >
              {day.done ? "●" : "○"}
            </span>
            <p className="text-xs">{day.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
