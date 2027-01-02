import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import { Typography } from "../typography";

type ProfileAchievementItem = {
  id: string;
  title: string;
  lead: string;
  earned: boolean;
};

export function ProfileAchievements({
  title,
  items,
  testId,
}: {
  title: string;
  items: ProfileAchievementItem[];
  testId?: string;
}) {
  return (
    <section className="flex flex-col gap-3" {...markupTestId(testId)}>
      <Typography as="h2" variant="sectionTitle">
        {title}
      </Typography>
      {items.map((item) => (
        <article
          key={item.id}
          className="flex items-center justify-between gap-3 rounded-19 bg-card p-4 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]"
          {...markupTestId(`profile-achievement-card-${item.id}`)}
        >
          <div>
            <p
              className={cx("mb-1", item.earned && "font-semibold")}
              {...markupTestId(`profile-achievement-${item.id}`)}
            >
              {item.title}
            </p>
            <Typography variant="lead">{item.lead}</Typography>
          </div>
          <span
            className={cx(
              "grid size-14 flex-none place-items-center rounded-full text-2xl",
              item.earned
                ? "bg-[#f8efd2] text-[#c7922b]"
                : "bg-[#f3f1ea] text-[#b9b3a4]",
            )}
            aria-hidden="true"
          >
            {item.earned ? "★" : "☆"}
          </span>
        </article>
      ))}
    </section>
  );
}
