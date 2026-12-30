"use client";

import {
  AxisLabel,
  ChartSvg,
  GridLines,
  chartColors,
  halo,
  textWidth,
} from "@/components/charts/primitives";
import { ChartBox } from "@/components/charts/chart-box";
import { ChartInspector, InspectorLayer } from "@/components/charts/inspector";
import { formatCurrency } from "@/lib/format";
import { formatWhole } from "@/lib/live-format";

import { moneyTicks, scaleTop } from "../chart-scale";
import type { SpendingPace } from "../spending-screen";
import {
  AXIS_LABEL_Y,
  CHART_BASE,
  CHART_HEIGHT,
  MIN_CHART_WIDTH,
  type ChartSize,
} from "./bar-layout";

type PaceVariant = "wide" | "narrow";

/**
 * Desenho de cada variante na largura natural (`width`); `right` é o espaço à direita da área,
 * para os rótulos. Na largura de verdade, a área estica e o texto fica do mesmo tamanho.
 */
const paceLayout: Record<
  PaceVariant,
  { width: number; x0: number; right: number; labelSide: "left" | "right"; showClose: boolean }
> = {
  wide: { width: 540, x0: 48, right: 70, labelSide: "left", showClose: true },
  narrow: { width: 360, x0: 40, right: 122, labelSide: "right", showClose: false },
};

/** Dias do eixo quando não há mês anterior para comparar. */
const FALLBACK_MONTH_DAYS = 31;
const SCALE_STEP_CENTS = 300_000;
/** Altura do topo da escala acima da linha de base, no tamanho natural. */
const PLOT_HEIGHT = 147.4;
/** Distância mínima entre os dois rótulos de hoje (uma linha de texto). */
const LABEL_LINE = 15;
/** Um dia do eixo mais perto do "hoje" do que isto (px) sai. */
const MIN_DAY_GAP = 24;

type PaceProps = { variant: PaceVariant; pace: SpendingPace; isClosed: boolean };

/** Gasto acumulado do mês contra o mês anterior (linha tracejada), se houver. */
export function SpendingPaceChart(props: PaceProps) {
  return (
    <ChartBox
      width={paceLayout[props.variant].width}
      height={CHART_HEIGHT}
      stretchX
      minWidth={MIN_CHART_WIDTH}
    >
      {(size) => <PaceChart {...props} size={size} />}
    </ChartBox>
  );
}

/** Posição dos rótulos e das linhas; `size` é o do viewBox (o que passa do natural vai para a área). */
function paceGeometry({ variant, pace, size }: PaceProps & { size: ChartSize }) {
  const { x0, right, labelSide } = paceLayout[variant];
  const { width, height } = size;
  const x1 = width - right;
  const extra = height - CHART_HEIGHT;
  const base = CHART_BASE + extra;
  const today = pace.throughDay;
  const current = pace.current.accumulatedCents;
  const previous = pace.previous?.accumulatedCents ?? [];
  const lastDay = Math.max(previous.length || FALLBACK_MONTH_DAYS, today);
  const topCents = scaleTop([...current, ...previous], SCALE_STEP_CENTS, SCALE_STEP_CENTS);
  const step = (x1 - x0) / (lastDay - 1);
  const x = (day: number) => x0 + (day - 1) * step;
  const y = (cents: number) => base - (cents / topCents) * (PLOT_HEIGHT + extra);
  // O mês anterior pode ter menos dias (dia 31 contra um mês de 30): vale o acumulado do último.
  const previousAt = (day: number) => previous[Math.min(day, previous.length) - 1] ?? 0;
  const todayX = x(today);
  const currentCents = current[today - 1] ?? 0;
  const previousCents = previousAt(today);
  const currentText = `${pace.current.label} ${formatWhole(currentCents)}`;
  const previousText = `${pace.previous?.label ?? ""} ${formatWhole(previousCents)}`;
  // No fim do mês (ou num mês fechado) o "hoje" encosta na borda: o rótulo que não couber à
  // direita vai para a esquerda, se couber antes do eixo.
  const fitsLeft = (text: string, fontSize: number, bold?: boolean) =>
    todayX - 10 - textWidth(text, fontSize, bold) > x0;
  const fitsRight = (text: string, fontSize: number, bold?: boolean) =>
    todayX + 10 + textWidth(text, fontSize, bold) <= width;
  // Os dois à esquerda, empilhados como à direita (um acima do outro, sem encostar).
  const areBothLeft =
    pace.previous !== null && !fitsRight(previousText, 12) && fitsLeft(previousText, 12);
  const labels = paceLabels({
    current: y(currentCents),
    previous: y(previousCents),
    left:
      !areBothLeft &&
      (labelSide === "left" || !fitsRight(currentText, 13, true)) &&
      fitsLeft(currentText, 13, true),
    top: 14,
    bottom: base - 4,
  });
  return {
    x0,
    x1,
    extra,
    base,
    x,
    y,
    topCents,
    lastDay,
    today,
    todayX,
    current,
    previous,
    previousAt,
    currentLabel: {
      text: currentText,
      isLeft: labels.left || areBothLeft,
      y: labels.current,
      pointY: y(currentCents),
    },
    previousLabel: {
      text: previousText,
      isLeft: areBothLeft,
      y: labels.previous,
      pointY: y(previousCents),
    },
  };
}

type PaceGeometry = ReturnType<typeof paceGeometry>;

const labelPosition = ({ todayX }: PaceGeometry, label: PaceGeometry["currentLabel"]) =>
  ({
    x: (label.isLeft ? todayX - 10 : todayX + 10).toFixed(1),
    y: label.y.toFixed(1),
    textAnchor: label.isLeft ? "end" : "start",
  }) as const;

function linePath({ x, y }: PaceGeometry, cents: number[]) {
  return cents
    .map((value, i) => `${i ? "L" : "M"}${x(i + 1).toFixed(1)},${y(value).toFixed(1)}`)
    .join(" ");
}

function PaceChart(props: PaceProps & { size: ChartSize }) {
  const { variant, pace, isClosed, size } = props;
  const geometry = paceGeometry(props);
  const { x0, x1, extra, base, x, y, topCents, lastDay, today, current } = geometry;
  const points = current.map((cents, i) => {
    const day = i + 1;
    const previousCents = geometry.previousAt(day);
    return {
      x: x(day),
      title: day === today && !isClosed ? `Hoje, dia ${today}` : `Dia ${day}`,
      rows: [
        {
          label: pace.current.label,
          value: formatCurrency(cents),
          color: chartColors.outflow,
          y: y(cents),
        },
        ...(pace.previous
          ? [
              {
                label: pace.previous.label,
                value: formatCurrency(previousCents),
                color: chartColors.label,
                y: y(previousCents),
              },
            ]
          : []),
      ],
    };
  });
  const axisDays = [...new Set([1, 10, 20, today, lastDay])]
    // Dia que encostaria no "hoje" sai (o "hoje" fica).
    .filter((day) => day === today || Math.abs(x(day) - geometry.todayX) >= MIN_DAY_GAP);

  return (
    <ChartInspector className="size-full" points={points} label="Ritmo de gastos do mês, dia a dia">
      <ChartSvg width={size.width} height={size.height} fill label={pace.description}>
        <GridLines ticks={moneyTicks(topCents)} x0={x0} x1={x1} y={y} labelX={x0 - 8} />
        {current.length > 0 && <CurrentMonthLine geometry={geometry} />}
        {pace.previous && (
          <PreviousMonthLine geometry={geometry} showClose={paceLayout[variant].showClose} />
        )}
        <line x1={x0} x2={x1} y1={base} y2={base} stroke={chartColors.axis} />
        {axisDays.map((day) => (
          <AxisLabel key={day} x={x(day)} y={AXIS_LABEL_Y + extra} highlight={day === today}>
            {day === today && !isClosed ? "hoje" : day}
          </AxisLabel>
        ))}
        <InspectorLayer x0={x0 - 6} x1={x1 + 6} top={14} bottom={base} />
      </ChartSvg>
    </ChartInspector>
  );
}

/** Área e linha do mês, com o ponto e o valor de hoje (ou do último dia). */
function CurrentMonthLine({ geometry }: { geometry: PaceGeometry }) {
  const { x0, base, todayX, current, currentLabel } = geometry;
  const line = linePath(geometry, current);
  return (
    <>
      <path
        d={`${line} L${todayX.toFixed(1)},${base} L${x0.toFixed(1)},${base} Z`}
        fill={chartColors.outflow}
        fillOpacity=".12"
      />
      <path
        d={line}
        fill="none"
        stroke={chartColors.outflow}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line
        x1={todayX.toFixed(1)}
        x2={todayX.toFixed(1)}
        y1="18"
        y2={base}
        stroke={chartColors.axis}
      />
      <circle
        cx={todayX.toFixed(1)}
        cy={currentLabel.pointY.toFixed(1)}
        r="5"
        fill={chartColors.outflow}
        stroke={chartColors.card}
        strokeWidth="2"
      />
      <text
        {...halo}
        {...labelPosition(geometry, currentLabel)}
        fontSize="13"
        fontWeight="800"
        fill={chartColors.sand}
      >
        {currentLabel.text}
      </text>
    </>
  );
}

/** Linha tracejada do mês anterior, com o valor no mesmo dia e o do fechamento. */
function PreviousMonthLine({
  geometry,
  showClose,
}: {
  geometry: PaceGeometry;
  showClose: boolean;
}) {
  const { x1, y, today, todayX, previous, previousLabel } = geometry;
  const closeCents = previous.at(-1) ?? 0;
  return (
    <>
      <path
        d={linePath(geometry, previous)}
        fill="none"
        stroke={chartColors.label}
        strokeWidth="2"
        strokeDasharray="6 5"
        strokeLinejoin="round"
      />
      <text
        {...halo}
        {...labelPosition(geometry, previousLabel)}
        fontSize="12"
        fill={chartColors.mist}
      >
        {previousLabel.text}
      </text>
      <circle
        cx={todayX.toFixed(1)}
        cy={previousLabel.pointY.toFixed(1)}
        r="4"
        fill={chartColors.label}
        stroke={chartColors.card}
        strokeWidth="2"
      />
      {/* O fechamento do mês anterior, quando o "hoje" ainda não chegou ao fim dele. */}
      {showClose && today < previous.length && (
        <text x={x1 + 6} y={(y(closeCents) + 4).toFixed(1)} fontSize="12" fill={chartColors.label}>
          {formatWhole(closeCents)}
        </text>
      )}
    </>
  );
}

/**
 * Altura (y) dos rótulos de hoje no ritmo: o do mês que gastou mais fica acima do ponto e o outro
 * abaixo, sempre a uma linha de distância e dentro da área do gráfico.
 */
export function paceLabels({
  current,
  previous,
  left,
  top,
  bottom,
}: {
  current: number;
  previous: number;
  left: boolean;
  top: number;
  bottom: number;
}) {
  const clamp = (v: number) => Math.min(bottom, Math.max(top + 12, v));
  // Rótulo à esquerda não disputa espaço com o da direita: cada um ao lado do seu ponto.
  if (left) return { left, current: clamp(current - 2), previous: clamp(previous + 14) };
  // Menor y = valor maior = mais acima no gráfico.
  const currentAbove = current <= previous;
  let upper = (currentAbove ? current : previous) - 6;
  let lower = (currentAbove ? previous : current) + 16;
  if (lower - upper < LABEL_LINE) {
    const mid = (upper + lower) / 2;
    upper = mid - LABEL_LINE / 2;
    lower = mid + LABEL_LINE / 2;
  }
  upper = clamp(upper);
  lower = Math.max(clamp(lower), upper + LABEL_LINE);
  return currentAbove
    ? { left, current: upper, previous: lower }
    : { left, current: lower, previous: upper };
}
