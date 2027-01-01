"use client";

import { useIntl } from "react-intl";
import { markupTestId } from "../markup-test-id";
import styles from "./skill-radar.module.css";

type SkillAxis = {
  id: string;
  label: string;
  value: number;
};

function pointOnAxis(
  index: number,
  total: number,
  radius: number,
  cx: number,
  cy: number,
): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
  return {
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius,
  };
}

function polygonPoints(
  axes: SkillAxis[],
  radius: number,
  cx: number,
  cy: number,
  scale: (axis: SkillAxis) => number,
): string {
  return axes
    .map((axis, index) => {
      const point = pointOnAxis(
        index,
        axes.length,
        radius * scale(axis),
        cx,
        cy,
      );
      return `${point.x},${point.y}`;
    })
    .join(" ");
}

export function SkillRadar({
  axes,
  testId,
}: {
  axes: SkillAxis[];
  testId?: string;
}) {
  const intl = useIntl();
  const size = 280;
  const cx = 140;
  const cy = 140;
  const radius = 88;
  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <div className={styles.radar} {...markupTestId(testId)}>
      <svg
        className={styles.chart}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={intl.formatMessage({ id: "profile.radar" })}
      >
        {rings.map((ring) => (
          <polygon
            key={ring}
            className={styles.ring}
            points={polygonPoints(axes, radius, cx, cy, () => ring)}
          />
        ))}
        {axes.map((axis, index) => {
          const edge = pointOnAxis(index, axes.length, radius, cx, cy);
          return (
            <line
              key={axis.id}
              className={styles.axis}
              x1={cx}
              y1={cy}
              x2={edge.x}
              y2={edge.y}
            />
          );
        })}
        <polygon
          className={styles.value}
          points={polygonPoints(axes, radius, cx, cy, (axis) =>
            Math.max(0, Math.min(100, axis.value)) / 100,
          )}
        />
        {axes.map((axis, index) => {
          const label = pointOnAxis(index, axes.length, radius + 28, cx, cy);
          return (
            <text
              key={`${axis.id}-label`}
              className={styles.label}
              x={label.x}
              y={label.y}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {axis.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
