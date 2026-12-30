"use client";

import {
  AxisLabel,
  ChartSvg,
  GridLines,
  chartColors,
  buildAfter,
  buildBar,
  halo,
  roundedBar,
} from "@/components/charts/primitives";
import { ChartBox } from "@/components/charts/chart-box";
import { ChartInspector, InspectorLayer } from "@/components/charts/inspector";
import { formatCurrency } from "@/lib/format";

import { axisLabel, scaleTop } from "../chart-scale";
import type { WeekdaySpending } from "../spending-screen";
import {
  AXIS_LABEL_Y,
  CHART_BASE,
  CHART_HEIGHT,
  MIN_CHART_WIDTH,
  barChartWidth,
  barLayout,
  type BarVariant,
  type ChartSize,
} from "./bar-layout";

type WeekdayProps = { variant: BarVariant; weekdays: WeekdaySpending };

const SCALE_STEP_CENTS = 10_000;
const MIN_SCALE_CENTS = 20_000;
/** Altura do topo da escala acima da linha de base, no tamanho natural. */
const PLOT_HEIGHT = 134.4;
const HIGHLIGHTED_DAYS = 2;

/** Gasto médio por dia da semana; os dois dias mais caros ficam em destaque. */
export function WeekdaySpendingChart(props: WeekdayProps) {
  return (
    <ChartBox
      width={barChartWidth(props.variant)}
      height={CHART_HEIGHT}
      stretchX
      minWidth={MIN_CHART_WIDTH}
    >
      {(size) => <WeekdayChart {...props} size={size} />}
    </ChartBox>
  );
}

function WeekdayChart({ variant, weekdays, size }: WeekdayProps & { size: ChartSize }) {
  const days = weekdays.days.map((day) => ({ ...day, cents: day.average.cents ?? 0 }));
  const extra = size.height - CHART_HEIGHT;
  const base = CHART_BASE + extra;
  const { x0, x1, bar, slot, barX } = barLayout({
    variant,
    width: size.width,
    count: days.length,
    wide: { x0: 48, bar: 36 },
    narrow: { x0: 36, bar: 26 },
  });
  const topCents = scaleTop(
    days.map((day) => day.cents),
    SCALE_STEP_CENTS,
    MIN_SCALE_CENTS,
  );
  const y = (cents: number) => base - (cents / topCents) * (PLOT_HEIGHT + extra);
  const highlighted = [...days]
    .sort((a, b) => b.cents - a.cents)
    .slice(0, HIGHLIGHTED_DAYS)
    .map((day) => day.label);
  const points = days.map((day, i) => ({
    x: barX(i) + bar / 2,
    title: day.name,
    rows: [
      { label: "por dia, em média", value: formatCurrency(day.cents), color: chartColors.outflow },
    ],
  }));

  return (
    <ChartInspector className="size-full" points={points} label="Gasto médio por dia da semana">
      <ChartSvg
        reveal="none"
        width={size.width}
        height={size.height}
        fill
        label={weekdays.description}
      >
        <GridLines
          ticks={[0, topCents / 2, topCents].map((value) => ({ value, label: axisLabel(value) }))}
          x0={x0}
          x1={x1}
          y={y}
          labelX={x0 - 8}
        />
        {days.map((day, i) => {
          const barStart = barX(i);
          const center = barStart + bar / 2;
          const isHighlighted = highlighted.includes(day.label);
          return (
            <g key={day.label}>
              <path
                d={roundedBar(barStart, y(day.cents), bar, base)}
                fill={chartColors.outflow}
                fillOpacity={isHighlighted ? 1 : 0.45}
                {...buildBar(i)}
              />
              {isHighlighted && (
                <text
                  {...buildAfter}
                  {...halo}
                  x={center.toFixed(1)}
                  y={(y(day.cents) - 8).toFixed(1)}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fill={chartColors.sand}
                >
                  {day.average.formatted}
                </text>
              )}
              <AxisLabel x={center} y={AXIS_LABEL_Y + extra} highlight={isHighlighted}>
                {day.label}
              </AxisLabel>
            </g>
          );
        })}
        <line x1={x0} x2={x1} y1={base} y2={base} stroke={chartColors.axis} />
        <InspectorLayer x0={x0} x1={x1} top={14} bottom={base} mode="band" bandWidth={slot} />
      </ChartSvg>
    </ChartInspector>
  );
}
