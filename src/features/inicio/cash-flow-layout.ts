import type { InspectPoint } from "@/components/charts/inspector";
import { chartColors } from "@/components/charts/primitives";
import { formatCurrency, formatWhole } from "@/lib/format";
import { MONTHS } from "@/lib/months";
import { capitalize } from "@/lib/text";

import type { HomeCashFlow } from "./home-screen";

/** Onde cada parte do gráfico de entradas e saídas fica, em px do desenho. TS puro, testado. */

export type CashFlowVariant = "wide" | "compact";
type Size = { width: number; height: number };

/**
 * Tamanho natural do viewBox: largo (rótulos à direita) e compacto (legenda fora). Os dois se
 * desenham na largura de verdade (1 unidade = 1 px), com o texto sempre no tamanho de leitura.
 */
export const NATURAL_SIZE: Record<CashFlowVariant, Size> = {
  wide: { width: 660, height: 170 },
  compact: { width: 320, height: 170 },
};
export const INCOME_COLOR = chartColors.arara;
export const SPENT_COLOR = chartColors.outflow;
export const PILL = { width: 140, height: 30 } as const;

const PLOT_LEFT = 52;
const PLOT_TOP = 14;
/** Linha de base e texto do eixo na altura natural (descem junto quando o bloco é mais alto). */
const BASELINE_Y = 140;
const TICK_LABEL_Y = 164;
/** Espaço à direita da área: os rótulos (largo) ou só a borda (compacto). */
const RIGHT_MARGIN: Record<CashFlowVariant, number> = { wide: 150, compact: 16 };
/** Distância mínima entre os rótulos de entradas e saídas (uma linha de texto). */
const LABEL_GAP = 17;
/** Altura da nota "previsão até dia 30", embaixo do rótulo de saídas. */
const NOTE_HEIGHT = 16;
/** Marcas do eixo mais perto que isto da de hoje saem. */
const MIN_TICK_GAP = 24;

const CENTS_PER_THOUSAND = 100_000;

type ValueAxis = { maxCents: number; ticks: { cents: number; label: string }[] };

/** Escala do eixo: o maior valor arredondado para cima em milhares pares. */
export function valueAxis(highestCents: number): ValueAxis {
  const thousands = Math.max(2, Math.ceil(highestCents / CENTS_PER_THOUSAND / 2) * 2);
  return {
    maxCents: thousands * CENTS_PER_THOUSAND,
    ticks: [0, thousands / 2, thousands].map((value) => ({
      cents: value * CENTS_PER_THOUSAND,
      label: `${value} mil`,
    })),
  };
}

type Scale = { x: (point: number) => number; y: (cents: number) => number };

/** Tudo o que o desenho precisa: posições, caminhos e textos. */
export function getCashFlowLayout(data: HomeCashFlow, variant: CashFlowVariant, size: Size) {
  const { pointCount, currentPoint } = data;
  const lastIncome = data.accumulatedIncomeCents.at(-1) ?? 0;
  const lastSpent = data.accumulatedSpentCents.at(-1) ?? 0;
  // Sem previsão (sem teto total), a linha de saídas segue reta até o fim do mês.
  const finalSpent = data.projectedSpentCents ?? lastSpent;
  const axis = valueAxis(Math.max(lastIncome, lastSpent, finalSpent));
  const extraHeight = size.height - NATURAL_SIZE[variant].height;
  const plot = {
    left: PLOT_LEFT,
    right: size.width - RIGHT_MARGIN[variant],
    top: PLOT_TOP,
    bottom: BASELINE_Y + extraHeight,
  };
  const step = (plot.right - plot.left) / (pointCount - 1);
  const scale: Scale = {
    x: (point) => plot.left + (point - 1) * step,
    y: (cents) => plot.bottom - (cents / axis.maxCents) * (plot.bottom - plot.top),
  };
  const current = {
    x: scale.x(currentPoint),
    incomeY: scale.y(lastIncome),
    spentY: scale.y(lastSpent),
  };
  const finalSpentY = scale.y(finalSpent);
  return {
    plot,
    valueTicks: axis.ticks.map((tick) => ({ ...tick, y: scale.y(tick.cents) })),
    pointTicks: toPointTicks(data, scale),
    tickLabelY: TICK_LABEL_Y + extraHeight,
    incomePath: stepPath(data.accumulatedIncomeCents, data.firstPoint, scale),
    spentPath: stepPath(data.accumulatedSpentCents, data.firstPoint, scale),
    incomeForecastPath: `M${current.x.toFixed(1)},${current.incomeY.toFixed(1)} H${plot.right}`,
    spentForecastPath: `M${current.x.toFixed(1)},${current.spentY.toFixed(1)} L${plot.right},${finalSpentY.toFixed(1)}`,
    leftoverArea: toLeftoverArea(data, scale),
    pill: placePill(current, plot),
    endLabels: {
      x: plot.right + 10,
      ...endLabels(current.incomeY + 5, finalSpentY + 5, data.projectedSpentCents !== null),
      incomeText: `Entradas ${formatWhole(lastIncome)}`,
      spentText: `Saídas ${formatWhole(finalSpent)}`,
    },
    points: toInspectPoints(data, scale),
  };
}

/**
 * A pílula "Sobrou" fica no vão entre as duas linhas em "hoje" (é o que sobrou), centrada no dia;
 * vão estreito demais, acima da linha de cima. Nunca em cima de uma linha ou de um rótulo.
 */
function placePill(
  current: { x: number; incomeY: number; spentY: number },
  plot: { left: number; right: number; top: number; bottom: number },
): { x: number; y: number } {
  const gapTop = Math.min(current.incomeY, current.spentY);
  const gapBottom = Math.max(current.incomeY, current.spentY);
  const minX = plot.left + 4;
  if (gapBottom - gapTop >= PILL.height + 12) {
    return {
      x: Math.min(Math.max(minX, current.x - PILL.width / 2), plot.right - PILL.width),
      y: (gapTop + gapBottom) / 2 - PILL.height / 2,
    };
  }
  const aboveY = gapTop - PILL.height - 6;
  const belowY = Math.min(gapBottom + 6, plot.bottom - PILL.height - 4);
  return {
    x: Math.max(minX, current.x - PILL.width - 10),
    // Sem espaço em cima (linha no topo), vai para baixo da linha de baixo.
    y: aboveY >= plot.top ? aboveY : belowY,
  };
}

/** Área entre as duas linhas (sobra acumulada), como pontos de um polígono. */
function toLeftoverArea(data: HomeCashFlow, { x, y }: Scale): string {
  const edgeOf = (values: number[]) =>
    values.flatMap((value, i) => [
      [x(data.firstPoint + i), y(value)],
      [x(Math.min(data.firstPoint + i + 1, data.currentPoint)), y(value)],
    ]);
  return [...edgeOf(data.accumulatedIncomeCents), ...edgeOf(data.accumulatedSpentCents).reverse()]
    .map((corner) => corner.map((coordinate) => coordinate.toFixed(1)).join(","))
    .join(" ");
}

/** Leitura ponto a ponto (até hoje): entradas e saídas acumuladas. */
function toInspectPoints(data: HomeCashFlow, { x, y }: Scale): InspectPoint[] {
  return data.accumulatedIncomeCents.map((income, i) => {
    const spent = data.accumulatedSpentCents[i] ?? 0;
    const point = data.firstPoint + i;
    return {
      x: x(point),
      title: toPointTitle(data, point),
      rows: [
        { label: "Entradas", value: formatCurrency(income), color: INCOME_COLOR, y: y(income) },
        { label: "Saídas", value: formatCurrency(spent), color: SPENT_COLOR, y: y(spent) },
      ],
    };
  });
}

function toPointTitle({ period, currentPoint }: HomeCashFlow, point: number): string {
  const isCurrent = point === currentPoint;
  if (period !== "year") return isCurrent ? `Hoje, dia ${point}` : `Dia ${point}`;
  const month = MONTHS[point - 1] ?? "";
  return isCurrent ? `${capitalize(month)}, até hoje` : `Até ${month}`;
}

/** Marcas do eixo de baixo: no ano, os meses ("jan"); no mês, os dias e "hoje". */
function toPointTicks({ period, pointCount, currentPoint }: HomeCashFlow, { x }: Scale) {
  const isYear = period === "year";
  // Marca que encostaria na de hoje sai (a de hoje fica); no ano, também o mês vizinho ("set out").
  const isFarFromCurrent = (point: number) =>
    Math.abs(x(point) - x(currentPoint)) >= MIN_TICK_GAP &&
    (!isYear || Math.abs(point - currentPoint) >= 2);
  return axisTicks(period, pointCount, currentPoint)
    .filter((point) => point === currentPoint || isFarFromCurrent(point))
    .map((point) => {
      const isCurrent = point === currentPoint;
      const day = isCurrent ? "hoje" : String(point);
      return { x: x(point), isCurrent, label: isYear ? MONTHS[point - 1]!.slice(0, 3) : day };
    });
}

/**
 * Altura (y) dos rótulos de entradas e saídas à direita: no ponto de cada linha, afastados quando
 * os valores são parecidos (com espaço para a "previsão" embaixo do de saídas).
 */
export function endLabels(
  income: number,
  spent: number,
  hasNote: boolean,
): { income: number; spent: number } {
  if (income <= spent) {
    // Entradas em cima: a nota da previsão fica embaixo das saídas, sem conflito.
    if (spent - income >= LABEL_GAP) return { income, spent };
    const mid = (income + spent) / 2;
    return { income: mid - LABEL_GAP / 2, spent: mid + LABEL_GAP / 2 };
  }
  // Saídas em cima: a nota fica entre as duas.
  const need = LABEL_GAP + (hasNote ? NOTE_HEIGHT : 0);
  if (income - spent >= need) return { income, spent };
  const mid = (income + spent) / 2;
  return { spent: mid - need / 2, income: mid + need / 2 };
}

/** Linha em degraus, de `firstPoint` em diante: cada dia é um patamar até o próximo lançamento. */
function stepPath(values: number[], firstPoint: number, { x, y }: Scale): string {
  return values
    .map((value, i) =>
      i === 0
        ? `M${x(firstPoint).toFixed(1)},${y(value).toFixed(1)}`
        : `H${x(firstPoint + i).toFixed(1)} V${y(value).toFixed(1)}`,
    )
    .join(" ");
}

/** Marcas do eixo: dias 1, 10 e 20 no mês; jan, abr, jul e out no ano. Sempre o fim e o atual. */
export function axisTicks(
  period: HomeCashFlow["period"],
  total: number,
  current: number,
): number[] {
  const base = period === "year" ? [1, 4, 7, 10] : [1, 10, 20];
  return [...new Set([...base, current, total])].sort((a, b) => a - b);
}
