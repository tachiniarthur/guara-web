import { ChartInspector, InspectorLayer } from "@/components/charts/inspector";
import { ChartSvg, chartColors } from "@/components/charts/primitives";

import type { SimulationResult } from "../simulator-screen";
import type { SimulatorAccent } from "./simulator-panel";

export type ChartVariant = "desktop" | "tablet" | "mobile";

const boxes: Record<
  ChartVariant,
  { width: number; height: number; goalFont: number; axisFont: number }
> = {
  desktop: { width: 900, height: 240, goalFont: 13, axisFont: 12 },
  tablet: { width: 720, height: 260, goalFont: 13, axisFont: 12 },
  mobile: { width: 340, height: 220, goalFont: 12, axisFont: 11 },
};

const TOP = 30;
const PAD_X = 8;
/** Folga acima do maior valor. */
const HEADROOM = 1.08;

/** Patrimônio projetado (área com degradê) contra o que foi depositado (tracejado), com a meta. */
export function ProjectionChart({
  variant,
  chart,
  accent,
}: {
  variant: ChartVariant;
  chart: NonNullable<SimulationResult["chart"]>;
  accent: SimulatorAccent;
}) {
  const { goal } = chart;
  const projected = chart.points.map((point) => point.projected.cents ?? 0);
  const deposited = chart.points.map((point) => point.deposited.cents ?? 0);
  const { width, height, goalFont, axisFont } = boxes[variant];
  const bottom = height - 26;
  const last = projected.length - 1;
  // A meta entra na escala: com a projeção abaixo dela, a linha da meta não sai do gráfico.
  const max = Math.max(...projected, goal?.cents ?? 0, 1) * HEADROOM;
  const x = (i: number) => PAD_X + (i * (width - PAD_X * 2)) / last;
  const y = (v: number) => bottom - (v / max) * (bottom - TOP);
  const line = (values: number[]) =>
    values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = (values: number[]) =>
    `${line(values)} L${x(last).toFixed(1)},${bottom} L${PAD_X}.0,${bottom} Z`;
  const stroke = chartColors[accent];
  const gradient = `projecao-${variant}-${accent}`;
  const endY = y(projected[last] ?? 0);
  const points = chart.points.map((point, index) => ({
    x: x(index),
    title: point.label,
    rows: [
      {
        label: "Projetado",
        value: point.projected.formatted,
        color: stroke,
        y: y(projected[index] ?? 0),
      },
      {
        label: "Depositado",
        value: point.deposited.formatted,
        color: chartColors.label,
        y: y(deposited[index] ?? 0),
      },
    ],
  }));

  return (
    <ChartInspector points={points} label="Projeção, ponto a ponto">
      <ChartSvg width={width} height={height} label={chart.description}>
        <defs>
          <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={stroke} stopOpacity=".35" />
            <stop offset="1" stopColor={stroke} stopOpacity=".03" />
          </linearGradient>
        </defs>
        <path d={area(deposited)} fill={chartColors.grid} opacity=".9" />
        <path d={area(projected)} fill={`url(#${gradient})`} />
        <path
          d={line(deposited)}
          fill="none"
          stroke={chartColors.label}
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        <path
          d={line(projected)}
          fill="none"
          stroke={stroke}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {goal && (
          <>
            <line
              x1={PAD_X}
              x2={width - PAD_X}
              y1={y(goal.cents).toFixed(1)}
              y2={y(goal.cents).toFixed(1)}
              stroke={chartColors.tucano}
              strokeWidth="1.6"
              strokeDasharray="3 4"
            />
            <text
              x="12"
              y={(y(goal.cents) - 8).toFixed(1)}
              fontSize={goalFont}
              fontWeight="700"
              fill={chartColors.tucano}
            >
              {goal.label}
            </text>
          </>
        )}
        <circle
          cx={x(last).toFixed(1)}
          cy={endY.toFixed(1)}
          r="5"
          fill={chartColors.card}
          stroke={stroke}
          strokeWidth="2.4"
        />
        <line x1={PAD_X} x2={width - PAD_X} y1={bottom} y2={bottom} stroke={chartColors.axis} />
        {chart.ticks.map((tick) => (
          <text
            key={tick.pointIndex}
            x={x(tick.pointIndex).toFixed(1)}
            y={height - 8}
            textAnchor={
              tick.pointIndex === 0 ? "start" : tick.pointIndex === last ? "end" : "middle"
            }
            fontSize={axisFont}
            fill={chartColors.label}
          >
            {tick.label}
          </text>
        ))}
        <InspectorLayer x0={0} x1={width} top={TOP - 10} bottom={bottom} />
      </ChartSvg>
    </ChartInspector>
  );
}
