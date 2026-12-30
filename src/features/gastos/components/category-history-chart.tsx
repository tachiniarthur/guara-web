import { ChartInspector, InspectorLayer } from "@/components/charts/inspector";
import { buildAfter, buildBar, ChartSvg, chartColors, halo } from "@/components/charts/primitives";

import type { BudgetPreviewData } from "../budget-form";

type History = BudgetPreviewData["history"];
type HistoryMonth = History["months"][number];
export type ChartVariant = "desktop" | "tablet" | "mobile";

const PAST_COLOR = "#3E6A8C";
const SIDE_PADDING = 8;
/** Quanto do alto da área o maior valor alcança (sobra espaço para o rótulo dele). */
const TALLEST_BAR_RATIO = 0.88;

const layouts: Record<
  ChartVariant,
  {
    width: number;
    height: number;
    base: number;
    barRatio: number;
    valueSize: number;
    monthSize: number;
    areValuesInside: boolean;
  }
> = {
  desktop: {
    width: 1000,
    height: 380,
    base: 340,
    barRatio: 0.5,
    valueSize: 18,
    monthSize: 17,
    areValuesInside: false,
  },
  tablet: {
    width: 700,
    height: 300,
    base: 260,
    barRatio: 0.5,
    valueSize: 16,
    monthSize: 15,
    areValuesInside: false,
  },
  mobile: {
    width: 340,
    height: 230,
    base: 200,
    barRatio: 0.72,
    valueSize: 12,
    monthSize: 11,
    areValuesInside: true,
  },
};

/** Uma barra baixa não tem espaço para o valor dentro dela. */
const MIN_HEIGHT_FOR_INSIDE_VALUE = 26;

function getBarColor(month: HistoryMonth): string {
  if (month.isOverLimit) return chartColors.urucum;
  return month.isCurrent ? chartColors.arara : PAST_COLOR;
}

/** Gasto mensal de uma categoria contra o teto novo e a média; o que passou do teto fica em urucum. */
export function CategoryHistoryChart({
  variant,
  history,
  limitLabel,
}: {
  variant: ChartVariant;
  history: History;
  /** "R$ 1.000"; `null` enquanto a pessoa não digitou o teto. */
  limitLabel: string | null;
}) {
  const layout = layouts[variant];
  const { width, height, base } = layout;
  const { months, averageCents, limitCents } = history;
  const slot = (width - SIDE_PADDING * 2) / Math.max(1, months.length);
  const largestCents = Math.max(
    1,
    limitCents ?? 0,
    averageCents ?? 0,
    ...months.map((month) => month.spentCents),
  );
  const toY = (cents: number) =>
    base - (Math.max(0, cents) / largestCents) * base * TALLEST_BAR_RATIO;
  const toCenter = (index: number) => SIDE_PADDING + slot * index + slot / 2;

  const points = months.map((month, index) => ({
    x: toCenter(index),
    title: month.isCurrent ? `${month.label} (até hoje)` : month.label,
    rows: [
      {
        label: month.isOverLimit ? "passou do teto" : "gasto",
        value: `R$ ${month.spentLabel}`,
        color: getBarColor(month),
      },
      ...(limitLabel ? [{ label: "teto novo", value: limitLabel, color: chartColors.tucano }] : []),
      ...(averageCents === null
        ? []
        : [{ label: "média", value: history.average.value, color: chartColors.mist }]),
    ],
  }));

  return (
    <ChartInspector points={points} label="Gasto da categoria por mês">
      <ChartSvg
        reveal="none"
        width={width}
        height={height}
        label={history.description}
        className="block h-auto w-full"
      >
        <line x1="0" x2={width} y1={base} y2={base} stroke={chartColors.axis} />
        {averageCents !== null && (
          <ReferenceLine
            width={width}
            y={toY(averageCents)}
            stroke={chartColors.label}
            strokeWidth="1.5"
            strokeDasharray="2 5"
          />
        )}
        {limitCents !== null && (
          <ReferenceLine
            width={width}
            y={toY(limitCents)}
            stroke={chartColors.tucano}
            strokeWidth="2"
            strokeDasharray="6 5"
          />
        )}
        {months.map((month, index) => (
          <MonthBar
            key={month.month}
            month={month}
            index={index}
            center={toCenter(index)}
            top={toY(month.spentCents)}
            barWidth={slot * layout.barRatio}
            layout={layout}
          />
        ))}
        {limitCents !== null && limitLabel && (
          <text
            x={width - 4}
            y={(toY(limitCents) - 8).toFixed(1)}
            textAnchor="end"
            fontSize={layout.monthSize}
            fontWeight="700"
            fill={chartColors.tucano}
            {...halo}
          >
            teto novo {limitLabel}
          </text>
        )}
        <InspectorLayer
          x0={SIDE_PADDING}
          x1={width - SIDE_PADDING}
          top={4}
          bottom={base}
          mode="band"
          bandWidth={slot}
        />
      </ChartSvg>
    </ChartInspector>
  );
}

function ReferenceLine({
  width,
  y,
  ...style
}: {
  width: number;
  y: number;
  stroke: string;
  strokeWidth: string;
  strokeDasharray: string;
}) {
  return <line x1="0" x2={width} y1={y.toFixed(1)} y2={y.toFixed(1)} {...style} />;
}

function MonthBar({
  month,
  index,
  center,
  top,
  barWidth,
  layout,
}: {
  month: HistoryMonth;
  index: number;
  center: number;
  top: number;
  barWidth: number;
  layout: (typeof layouts)[ChartVariant];
}) {
  const { base, height, valueSize, monthSize } = layout;
  const barHeight = base - top;
  const isValueInside = layout.areValuesInside && barHeight >= MIN_HEIGHT_FOR_INSIDE_VALUE;
  const isBright = month.isOverLimit || month.isCurrent;
  const outsideColor = month.isOverLimit ? chartColors.urucum : chartColors.sand;
  const insideColor = isBright ? chartColors.canvas : chartColors.sand;
  return (
    <>
      <rect
        x={(center - barWidth / 2).toFixed(1)}
        y={top.toFixed(1)}
        width={barWidth.toFixed(1)}
        height={barHeight.toFixed(1)}
        rx="6"
        fill={getBarColor(month)}
        {...buildBar(index)}
      />
      <g {...buildAfter}>
        <text
          x={center.toFixed(1)}
          y={(isValueInside ? top + 18 : top - 10).toFixed(1)}
          textAnchor="middle"
          fontSize={valueSize}
          fontWeight="700"
          fill={isValueInside ? insideColor : outsideColor}
        >
          {month.spentLabel}
        </text>
        <text
          x={center.toFixed(1)}
          y={height - 12}
          textAnchor="middle"
          fontSize={monthSize}
          fill={chartColors.label}
        >
          {month.label}
        </text>
      </g>
    </>
  );
}
