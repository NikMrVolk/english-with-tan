import { markupTestId } from "../markup-test-id";
import { SkillRadar } from "../skill-radar";
import { Typography } from "../typography";

type ProfileRadarAxis = {
  id: string;
  label: string;
  value: number;
};

export function ProfileRadarCard({
  title,
  axes,
  testId,
  chartTestId,
}: {
  title: string;
  axes: ProfileRadarAxis[];
  testId?: string;
  chartTestId?: string;
}) {
  return (
    <section
      className="flex flex-col gap-2.5 rounded-19 bg-card p-4 [box-shadow:0_8px_24px_rgba(37,37,37,0.06)]"
      {...markupTestId(testId)}
    >
      <Typography as="h2" variant="sectionTitle">
        {title}
      </Typography>
      <div className="flex justify-center">
        <SkillRadar axes={axes} testId={chartTestId} />
      </div>
      <div className="grid grid-cols-[1fr_1fr] gap-2">
        {axes.map((axis) => (
          <p
            key={axis.id}
            className="rounded-14 bg-[#f6f7f8] px-3 py-2 text-sm"
            {...markupTestId(`profile-axis-${axis.id}`)}
          >
            {axis.label}: {axis.value}
          </p>
        ))}
      </div>
    </section>
  );
}
