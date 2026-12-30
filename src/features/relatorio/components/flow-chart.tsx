import { ChartInspector, InspectorLayer } from "@/components/charts/inspector";
import { ChartSvg, chartColors } from "@/components/charts/primitives";

import { axisMoney, niceScale } from "../chart-scale";
import type { ReportFlow } from "../report-screen";
import {
  CHART_LEFT,
  CHART_TOP,
  GridLine,
  getChartFrame,
  type ReportChartVariant,
} from "./chart-frame";

type FlowGroup = ReportFlow["groups"][number];

const MAX_BAR_WIDTH = 46;
const BAR_GAP = 2;
/** Espera máxima entre a primeira e a última barra, e entre uma e a seguinte (ms). */
const BUILD_TIME = 720;
const MAX_BUILD_STEP = 90;
/** Com mais grupos que isso o eixo usa o rótulo curto. */
const MAX_LONG_LABELS = 4;

const toReais = ({ cents }: FlowGroup["income"]) => (cents ?? 0) / 100;

/** Entradas e saídas por grupo (dia, semana ou mês), em pares de barras. */
export function FlowChart({ variant, flow }: { variant: ReportChartVariant; flow: ReportFlow }) {
  const { width, height, font, right, bottom, axisY } = getChartFrame(variant);
  const isCompact = variant === "mobile";
  const { groups, description } = flow;
  const { max, ticks } = niceScale(
    groups.flatMap(({ income, spent }) => [toReais(income), toReais(spent)]),
    2,
    true,
  );
  const y = (value: number) => bottom - (Math.max(0, value) / max) * (bottom - CHART_TOP);
  const groupWidth = (right - CHART_LEFT) / Math.max(1, groups.length);
  const barWidth = Math.min(MAX_BAR_WIDTH, groupWidth * 0.28);
  const centerOf = (index: number) => CHART_LEFT + (index + 0.5) * groupWidth;
  // Com muitos grupos o valor fica só na leitura do gráfico (os textos se encostariam).
  const showsValues = groupWidth >= (isCompact ? 60 : 70);
  // Rótulos do eixo: todos se couberem, senão um sim, um não (o último sempre).
  const labelEvery = groupWidth >= (isCompact ? 34 : 56) ? 1 : 2;
  const usesShortLabel = isCompact || groups.length > MAX_LONG_LABELS;
  const buildStep = Math.min(MAX_BUILD_STEP, BUILD_TIME / Math.max(1, groups.length));

  const inspect = groups.map((group, index) => ({
    x: centerOf(index),
    title: group.isPartial ? `${group.label} (até hoje)` : group.label,
    rows: [
      { label: "Entrou", value: group.income.formatted, color: chartColors.arara },
      { label: "Saiu", value: group.spent.formatted, color: chartColors.urucum },
    ],
  }));

  return (
    <ChartInspector points={inspect} label="Entradas e saídas">
      <ChartSvg reveal="none" width={width} height={height} label={description}>
        {ticks.map((tick) => (
          <GridLine
            key={tick}
            y={y(tick)}
            right={right}
            label={axisMoney(tick, isCompact)}
            font={font}
            solid={tick === 0}
          />
        ))}
        {groups.map((group, index) => {
          const center = centerOf(index);
          const shared = { width: barWidth, bottom, y, font, isCompact, showsValue: showsValues };
          return (
            <g key={`${group.label}-${index}`}>
              <FlowBar
                {...shared}
                value={toReais(group.income)}
                x={center - BAR_GAP - barWidth}
                color={chartColors.arara}
                delay={index * 2 * buildStep}
              />
              <FlowBar
                {...shared}
                value={toReais(group.spent)}
                x={center + BAR_GAP}
                color={chartColors.urucum}
                delay={(index * 2 + 1) * buildStep}
              />
              {(groups.length - 1 - index) % labelEvery === 0 && (
                <text
                  x={center.toFixed(1)}
                  y={axisY}
                  textAnchor="middle"
                  fontSize={font}
                  fill={chartColors.label}
                >
                  {`${usesShortLabel ? group.shortLabel : group.label}${group.isPartial ? "*" : ""}`}
                </text>
              )}
            </g>
          );
        })}
        <InspectorLayer
          x0={CHART_LEFT}
          x1={right}
          top={CHART_TOP - 10}
          bottom={bottom}
          mode="band"
          bandWidth={groupWidth}
        />
      </ChartSvg>
    </ChartInspector>
  );
}

/** Uma barra que cresce da base; o valor aparece depois. Sem valor, um "0" no lugar. */
function FlowBar({
  value,
  x,
  width,
  bottom,
  y,
  color,
  delay,
  font,
  isCompact,
  showsValue,
}: {
  value: number;
  x: number;
  width: number;
  bottom: number;
  y: (value: number) => number;
  color: string;
  delay: number;
  font: number;
  isCompact: boolean;
  showsValue: boolean;
}) {
  const center = (x + width / 2).toFixed(1);
  if (value <= 0) {
    if (!showsValue) return null;
    return (
      <text
        x={center}
        y={(bottom - 8).toFixed(1)}
        textAnchor="middle"
        fontSize={font}
        fill={chartColors.label}
      >
        0
      </text>
    );
  }
  return (
    <g>
      <rect
        x={x.toFixed(1)}
        y={y(value).toFixed(1)}
        width={width.toFixed(1)}
        height={(bottom - y(value)).toFixed(1)}
        rx={Math.min(5, width / 2).toFixed(1)}
        fill={color}
        className="build-bar"
        style={{ animationDelay: `${delay}ms` }}
      />
      {showsValue && (
        <text
          className="build-after"
          x={center}
          y={(y(value) - 8).toFixed(1)}
          textAnchor="middle"
          fontSize={font}
          fontWeight="700"
          fill={color}
        >
          {isCompact ? toThousands(value) : toWholeReais(value)}
        </text>
      )}
    </g>
  );
}

const toWholeReais = (value: number) => Math.round(value).toLocaleString("pt-BR");
const toThousands = (value: number) => (value / 1000).toFixed(1).replace(".", ",");
