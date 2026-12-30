import { ChartInspector, InspectorLayer, type InspectPoint } from "@/components/charts/inspector";
import { ChartSvg, chartColors } from "@/components/charts/primitives";

import { axisMoney, niceScale } from "../chart-scale";
import type { ReportBalance } from "../report-screen";
import {
  CHART_LEFT,
  CHART_TOP,
  GridLine,
  getChartFrame,
  type ReportChartVariant,
} from "./chart-frame";

type BalancePoint = ReportBalance["points"][number];
type BalanceEvent = ReportBalance["events"][number];

/** Fundo da área sob o saldo (arara bem escura). */
const AREA_FILL = "#172838";
const EVENT_COLOR = { income: chartColors.arara, expense: chartColors.urucum };
/** Alturas alternadas dos rótulos dos eventos, para os vizinhos não se encostarem. */
const EVENT_LABEL_ROWS = [26, 46];
/** Perto das bordas o rótulo cresce para dentro, para não sair do gráfico. */
const EDGE_DISTANCE = 70;

const toReais = ({ balance }: BalancePoint) => (balance.cents ?? 0) / 100;

/** Saldo ponto a ponto, com projeção tracejada e os movimentos que mais pesaram. */
export function BalanceChart({
  variant,
  balance,
}: {
  variant: ReportChartVariant;
  balance: ReportBalance;
}) {
  const { width, height, font, right, bottom, axisY } = getChartFrame(variant);
  const { points, projection, events, axis, description } = balance;
  const values = points.map(toReais);
  const projectedValues = projection.map(toReais);
  const { min, max, ticks } = niceScale([...values, ...projectedValues]);
  const slots = Math.max(2, points.length + projection.length);
  const x = (index: number) => CHART_LEFT + (index * (right - CHART_LEFT)) / (slots - 1);
  const y = (value: number) => bottom - ((value - min) / (max - min)) * (bottom - CHART_TOP);

  const lastIndex = points.length - 1;
  const line = toPath(values.map((value, index) => [x(index), y(value)]));
  // A previsão continua a linha: começa no último ponto real.
  const projectionLine = toPath(
    [values[lastIndex] ?? 0, ...projectedValues].map((value, index) => [
      x(lastIndex + index),
      y(value),
    ]),
  );

  return (
    <ChartInspector points={toInspectPoints(balance, x, y)} label="Saldo">
      <ChartSvg reveal="none" width={width} height={height} label={description}>
        {ticks.map((tick) => (
          <GridLine key={tick} y={y(tick)} right={right} label={axisMoney(tick)} font={font} />
        ))}
        {/* Construído desde o zero: a linha se desenha, depois vêm a área, a previsão e os eventos. */}
        {points.length > 0 && (
          <path
            d={`${line} L${x(lastIndex).toFixed(1)},${bottom} L${CHART_LEFT}.0,${bottom} Z`}
            fill={AREA_FILL}
            className="build-after"
          />
        )}
        <path
          d={line}
          pathLength={1}
          fill="none"
          stroke={chartColors.arara}
          strokeWidth="2.6"
          strokeLinejoin="round"
          className="build-line"
        />
        {projection.length > 0 && (
          <path
            d={projectionLine}
            fill="none"
            stroke={chartColors.arara}
            strokeWidth="2"
            strokeDasharray="5 5"
            className="build-after"
          />
        )}
        <line x1={CHART_LEFT} x2={right} y1={bottom} y2={bottom} stroke={chartColors.axis} />
        {events.map((event, index) => (
          <EventMark
            key={`${event.pointIndex}-${event.kind}`}
            event={event}
            x={x(event.pointIndex)}
            y={y(values[event.pointIndex] ?? 0)}
            labelY={EVENT_LABEL_ROWS[index % EVENT_LABEL_ROWS.length]!}
            right={right}
            font={font}
          />
        ))}
        {axis.map((tick) => (
          <text
            key={tick.pointIndex}
            x={x(tick.pointIndex).toFixed(1)}
            y={axisY}
            textAnchor="middle"
            fontSize={font}
            fill={tick.isToday ? chartColors.sand : chartColors.label}
            fontWeight={tick.isToday ? "700" : "400"}
          >
            {tick.label}
          </text>
        ))}
        <InspectorLayer x0={CHART_LEFT - 6} x1={right + 6} top={CHART_TOP - 10} bottom={bottom} />
      </ChartSvg>
    </ChartInspector>
  );
}

const toPath = (points: [x: number, y: number][]) =>
  points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");

/** Leitura: o saldo de cada ponto real (com o que pesou nele); dali em diante, a previsão. */
function toInspectPoints(
  { points, projection, events }: ReportBalance,
  x: (index: number) => number,
  y: (value: number) => number,
): InspectPoint[] {
  const real = points.map((point, index) => ({
    x: x(index),
    title: point.title,
    rows: [
      {
        label: "Saldo",
        value: point.balance.formatted,
        color: chartColors.arara,
        y: y(toReais(point)),
      },
      ...events
        .filter((event) => event.pointIndex === index)
        .map((event) => ({
          label: "pesou no saldo",
          value: event.label,
          color: EVENT_COLOR[event.kind],
        })),
    ],
  }));
  const projected = projection.map((point, index) => ({
    x: x(points.length + index),
    title: point.title,
    rows: [
      {
        label: "Saldo previsto",
        value: point.balance.formatted,
        color: chartColors.arara,
        y: y(toReais(point)),
      },
    ],
  }));
  return [...real, ...projected];
}

/** Um movimento que pesou: o ponto na linha e o nome dele acima. */
function EventMark({
  event,
  x,
  y,
  labelY,
  right,
  font,
}: {
  event: BalanceEvent;
  x: number;
  y: number;
  labelY: number;
  right: number;
  font: number;
}) {
  const color = EVENT_COLOR[event.kind];
  return (
    <g className="build-after">
      <line
        x1={x.toFixed(1)}
        x2={x.toFixed(1)}
        y1={(labelY + 6).toFixed(1)}
        y2={(y - 7).toFixed(1)}
        stroke={color}
        strokeWidth="1"
        opacity=".7"
      />
      <circle
        cx={x.toFixed(1)}
        cy={y.toFixed(1)}
        r="5.5"
        fill={chartColors.card}
        stroke={color}
        strokeWidth="2.4"
      />
      <text
        x={x.toFixed(1)}
        y={labelY.toFixed(1)}
        textAnchor={getLabelAnchor(x, right)}
        fontSize={font}
        fontWeight="700"
        fill={event.kind === "expense" ? chartColors.urucum : chartColors.sand}
      >
        {event.label}
      </text>
    </g>
  );
}

function getLabelAnchor(x: number, right: number): "start" | "middle" | "end" {
  if (x < CHART_LEFT + EDGE_DISTANCE) return "start";
  return x > right - EDGE_DISTANCE ? "end" : "middle";
}
