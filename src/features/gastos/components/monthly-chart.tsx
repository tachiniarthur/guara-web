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
  textWidth,
} from "@/components/charts/primitives";
import { ChartBox } from "@/components/charts/chart-box";
import { ChartInspector, InspectorLayer } from "@/components/charts/inspector";
import { formatCurrency } from "@/lib/format";

import { moneyTicks, scaleTop } from "../chart-scale";
import type { MonthlySpending } from "../spending-screen";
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

type MonthlyProps = { variant: BarVariant; monthly: MonthlySpending };

const SCALE_STEP_CENTS = 300_000;
/** Altura do topo da escala acima da linha de base, no tamanho natural. */
const PLOT_HEIGHT = 144;

/** Total gasto por mês, com a média dos meses anteriores e a previsão do mês atual. */
export function MonthlySpendingChart(props: MonthlyProps) {
  return (
    <ChartBox
      width={barChartWidth(props.variant)}
      height={CHART_HEIGHT}
      stretchX
      minWidth={MIN_CHART_WIDTH}
    >
      {(size) => <MonthlyChart {...props} size={size} />}
    </ChartBox>
  );
}

function MonthlyChart({ variant, monthly, size }: MonthlyProps & { size: ChartSize }) {
  const { months, projected, average } = monthly;
  const extra = size.height - CHART_HEIGHT;
  const base = CHART_BASE + extra;
  const bars = barLayout({
    variant,
    width: size.width,
    count: months.length,
    wide: { x0: 48, bar: 40 },
    narrow: { x0: 40, bar: 30 },
  });
  const { x0, x1, bar, slot, barX } = bars;
  const spentCents = months.map(({ spent }) => spent.cents ?? 0);
  const topCents = scaleTop(
    [...spentCents, projected?.cents ?? 0, average?.cents ?? 0],
    SCALE_STEP_CENTS,
    SCALE_STEP_CENTS,
  );
  const y = (cents: number) => base - (cents / topCents) * (PLOT_HEIGHT + extra);
  const last = months.length - 1;
  const highest = highestClosedMonth(spentCents);
  const labeledBars = [...new Set([highest, last])].filter((index) => index >= 0);
  const points = months.map((month, i) => ({
    x: barX(i) + bar / 2,
    // Só o mês em andamento (com previsão) é "até hoje"; num mês fechado, o total dele.
    title: i === last && projected ? `${month.name} (até hoje)` : month.name,
    rows: [
      { label: "Gasto", value: formatCurrency(month.spent.cents), color: chartColors.outflow },
      ...(i === last && projected
        ? [
            {
              label: "Previsão do mês",
              value: formatCurrency(projected.cents),
              color: chartColors.outflow,
            },
          ]
        : []),
      ...(average
        ? [{ label: "Média", value: formatCurrency(average.cents), color: chartColors.mist }]
        : []),
    ],
  }));

  return (
    <ChartInspector className="size-full" points={points} label="Gasto por mês">
      <ChartSvg
        reveal="none"
        width={size.width}
        height={size.height}
        fill
        label={monthly.description}
      >
        <GridLines ticks={moneyTicks(topCents)} x0={x0} x1={x1} y={y} labelX={x0 - 8} />
        {months.map((month, i) => {
          const barStart = barX(i);
          const center = barStart + bar / 2;
          const top = y(spentCents[i] ?? 0);
          const isLast = i === last;
          return (
            <g key={month.month}>
              {isLast && projected && (
                <rect
                  x={barStart.toFixed(1)}
                  y={y(projected.cents ?? 0).toFixed(1)}
                  width={bar}
                  height={(base - y(projected.cents ?? 0)).toFixed(1)}
                  rx="4"
                  fill="none"
                  stroke={chartColors.outflow}
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  {...buildAfter}
                />
              )}
              <path
                d={roundedBar(barStart, top, bar, base)}
                fill={chartColors.outflow}
                fillOpacity={isLast ? 1 : 0.55}
                {...buildBar(i)}
              />
              {labeledBars.includes(i) && (
                <text
                  {...buildAfter}
                  {...halo}
                  x={center.toFixed(1)}
                  // O valor fica em cima da barra dele (não da previsão tracejada, que é outro
                  // número e aparece na leitura e no rodapé).
                  y={(top - 8).toFixed(1)}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fill={chartColors.sand}
                >
                  {month.spent.formatted}
                </text>
              )}
              <AxisLabel x={center} y={AXIS_LABEL_Y + extra} highlight={isLast}>
                {month.label}
              </AxisLabel>
            </g>
          );
        })}
        {average && (
          <AverageLine
            y={y(average.cents ?? 0)}
            x0={x0}
            x1={x1}
            text={`média ${average.formatted}`}
            obstacles={labeledBars.map((i) => ({
              center: barX(i) + bar / 2,
              width: textWidth(months[i]?.spent.formatted ?? "", 12, true),
              y: y(spentCents[i] ?? 0) - 8,
            }))}
          />
        )}
        <line x1={x0} x2={x1} y1={base} y2={base} stroke={chartColors.axis} />
        <InspectorLayer x0={x0} x1={x1} top={14} bottom={base} mode="band" bandWidth={slot} />
      </ChartSvg>
    </ChartInspector>
  );
}

/** Posição do mês mais caro entre os anteriores ao último (0 quando só há um). */
function highestClosedMonth(spentCents: number[]) {
  return spentCents
    .slice(0, -1)
    .reduce((best, cents, i, closed) => (cents > (closed[best] ?? 0) ? i : best), 0);
}

/**
 * Linha pontilhada da média. O rótulo fica à esquerda, acima da linha; se encostar no valor de uma
 * barra rotulada (`obstacles`), vai para baixo dela.
 */
function AverageLine({
  y,
  x0,
  x1,
  text,
  obstacles,
}: {
  y: number;
  x0: number;
  x1: number;
  text: string;
  obstacles: { center: number; width: number; y: number }[];
}) {
  const above = y - 6;
  const start = x0 + 4;
  const end = start + textWidth(text, 12);
  const isBlocked = obstacles.some(
    (label) =>
      label.center + label.width / 2 > start &&
      label.center - label.width / 2 < end &&
      Math.abs(label.y - above) < 14,
  );
  return (
    <>
      <line
        x1={x0}
        x2={x1}
        y1={y.toFixed(1)}
        y2={y.toFixed(1)}
        stroke={chartColors.mist}
        strokeWidth="1.5"
        strokeDasharray="2 4"
      />
      <text
        {...halo}
        x={start}
        y={(isBlocked ? y + 15 : above).toFixed(1)}
        fontSize="12"
        fill={chartColors.mist}
      >
        {text}
      </text>
    </>
  );
}
