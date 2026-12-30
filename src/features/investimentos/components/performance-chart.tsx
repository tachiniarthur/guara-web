"use client";

import { ChartFit } from "@/components/charts/chart-fit";
import { ChartInspector, InspectorLayer } from "@/components/charts/inspector";
import { CHART_FONT, chartColors, halo } from "@/components/charts/primitives";

import type { PerformanceView } from "../investments-screen";
import { layoutPerformanceChart, type PerformanceChartSize } from "../performance-chart-layout";

const WIDE: PerformanceChartSize = {
  width: 560,
  height: 280,
  right: 550,
  labelRight: 542,
  zero: 233.4,
  top: 25.4,
  labelAbove: 20,
  labelBelow: 36,
  fontSize: 9,
  monthFontSize: 8.5,
  monthY: 270,
  dotRadius: 4.5,
};

const NARROW: PerformanceChartSize = {
  width: 320,
  height: 150,
  right: 310,
  labelRight: 300,
  zero: 105.3,
  top: 17.3,
  labelAbove: 11,
  labelBelow: 39.3,
  fontSize: 12,
  monthFontSize: 11,
  monthY: 146,
  dotRadius: 4,
};

/** Rentabilidade acumulada da carteira (verde) contra o CDI (tracejado), na largura do bloco. */
export function PerformanceChart({ performance }: { performance: PerformanceView }) {
  return (
    <ChartFit
      narrow={<PerformanceCurve performance={performance} size={NARROW} />}
      wide={<PerformanceCurve performance={performance} size={WIDE} />}
    />
  );
}

function PerformanceCurve({
  performance: { title, points },
  size,
}: {
  performance: PerformanceView;
  size: PerformanceChartSize;
}) {
  const { xOf, yOf, ticks, portfolioPath, cdiPath, lineLabels, axis } = layoutPerformanceChart(
    points,
    size,
  );
  const last = points.at(-1);
  const lastCdi = points.findLast(({ cdi }) => cdi.value !== null)?.cdi;
  const summary = [
    `carteira ${last?.portfolio.formatted ?? "sem dados"}`,
    ...(lastCdi ? [`CDI ${lastCdi.formatted}`] : []),
  ].join(", ");

  return (
    <ChartInspector
      points={points.map((point, index) => toInspectPoint(point, xOf(index), yOf))}
      label="Rentabilidade da carteira contra o CDI, mês a mês"
    >
      <svg
        width="100%"
        viewBox={`0 0 ${size.width} ${size.height}`}
        role="img"
        aria-label={`${title}: ${summary}`}
        className="block h-auto w-full animate-reveal-x"
        fontFamily={CHART_FONT}
      >
        {ticks.map(({ value, y }) => (
          <line
            key={value}
            x1="0"
            x2={size.width}
            y1={y.toFixed(1)}
            y2={y.toFixed(1)}
            stroke={chartColors.grid}
            strokeDasharray="2 4"
          />
        ))}
        <path
          d={cdiPath}
          fill="none"
          stroke={chartColors.label}
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <path
          d={portfolioPath}
          fill="none"
          stroke={chartColors.folha}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {last && (
          <circle
            cx={xOf(points.length - 1).toFixed(1)}
            cy={yOf(last.portfolio.value ?? 0).toFixed(1)}
            r={size.dotRadius}
            fill={chartColors.card}
            stroke={chartColors.folha}
            strokeWidth="2"
          />
        )}
        {last && lineLabels.portfolioY !== null && (
          <text
            {...halo}
            x={size.labelRight}
            y={lineLabels.portfolioY.toFixed(1)}
            textAnchor="end"
            fontSize={size.fontSize}
            fontWeight="700"
            fill={chartColors.folha}
          >
            Carteira {last.portfolio.formatted}
          </text>
        )}
        {lastCdi && lineLabels.cdiY !== null && (
          <text
            {...halo}
            x={size.labelRight}
            y={lineLabels.cdiY.toFixed(1)}
            textAnchor="end"
            fontSize={size.fontSize}
            fill={chartColors.mist}
          >
            CDI {lastCdi.formatted}
          </text>
        )}
        {axis.map(({ label, x, anchor }) => (
          <text
            key={x}
            x={x.toFixed(1)}
            y={size.monthY}
            textAnchor={anchor}
            fontSize={size.monthFontSize}
            fill={chartColors.label}
          >
            {label}
          </text>
        ))}
        <InspectorLayer x0={0} x1={size.width} top={4} bottom={size.zero + 8} />
      </svg>
    </ChartInspector>
  );
}

function toInspectPoint(
  { label, portfolio, cdi }: PerformanceView["points"][number],
  x: number,
  yOf: (value: number) => number,
) {
  const rows = [{ name: "Carteira", share: portfolio, color: chartColors.folha as string }];
  if (cdi.value !== null) rows.push({ name: "CDI", share: cdi, color: chartColors.label });
  return {
    x,
    title: `Até ${label}`,
    rows: rows.map(({ name, share, color }) => ({
      label: name,
      value: share.formatted,
      color,
      y: yOf(share.value ?? 0),
    })),
  };
}
