import { textWidth } from "@/components/charts/primitives";

import type { PerformanceView } from "./investments-screen";

/** Medidas do gráfico de rentabilidade, em unidades do viewBox. */
export type PerformanceChartSize = {
  width: number;
  height: number;
  /** X do último ponto e dos rótulos das linhas. */
  right: number;
  labelRight: number;
  /** Y do zero e do topo da escala. */
  zero: number;
  top: number;
  /** Distância do rótulo de cada linha até o último ponto dela. */
  labelAbove: number;
  labelBelow: number;
  fontSize: number;
  monthFontSize: number;
  monthY: number;
  /** Raio do marcador do último ponto. */
  dotRadius: number;
};

const LEFT = 10;
/** A escala vai de 0 a pelo menos 12%, para um rendimento pequeno não parecer enorme. */
const MIN_SCALE_TOP = 12;
const MAX_AXIS_LABELS = 7;
const GRID_STEPS = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];

/** Onde cada linha, rótulo e grade do gráfico fica. Função pura. */
export function layoutPerformanceChart(
  points: PerformanceView["points"],
  size: PerformanceChartSize,
) {
  const portfolio = points.map((point) => point.portfolio.value);
  const cdi = points.map((point) => point.cdi.value);
  const known = [...portfolio, ...cdi].filter((value) => value !== null);
  // Rentabilidade negativa desce o zero (até acima dos meses) em vez de sair do gráfico.
  const high = Math.max(MIN_SCALE_TOP, ...known);
  const low = Math.min(0, ...known);
  const bottom = low < 0 ? size.monthY - size.monthFontSize - 8 : size.zero;
  const step = (size.right - LEFT) / Math.max(points.length - 1, 1);

  const xOf = (index: number) => LEFT + index * step;
  const yOf = (value: number) => bottom - ((value - low) / (high - low)) * (bottom - size.top);
  const labels = points.map(({ label }) => label);
  return {
    xOf,
    yOf,
    ticks: gridTicks(low, high).map((value) => ({ value, y: yOf(value) })),
    portfolioPath: linePath(portfolio, xOf, yOf),
    cdiPath: linePath(cdi, xOf, yOf),
    lineLabels: placeLineLabels(lastValue(portfolio), lastValue(cdi), yOf, size),
    axis: axisIndexes(points.length, axisFit(labels, size.monthFontSize, size.right - LEFT)).map(
      (index) => {
        const label = labels[index] ?? "";
        const x = xOf(index);
        return {
          label,
          x,
          anchor: axisAnchor(x, textWidth(label, size.monthFontSize), size.width),
        };
      },
    ),
  };
}

/** A linha quebra nos meses sem valor, em vez de despencar até o zero. */
export function linePath(
  values: (number | null)[],
  xOf: (index: number) => number,
  yOf: (value: number) => number,
): string {
  return values
    .flatMap((value, index) => {
      if (value === null) return [];
      const startsSegment = index === 0 || values[index - 1] === null;
      return [`${startsSegment ? "M" : "L"}${xOf(index).toFixed(1)},${yOf(value).toFixed(1)}`];
    })
    .join(" ");
}

/** Até 7 rótulos no eixo, em passo fixo e sempre com o último mês (12 meses: um sim, um não). */
export function axisIndexes(count: number, max = MAX_AXIS_LABELS): number[] {
  const step = Math.max(1, Math.ceil(count / max));
  const indexes: number[] = [];
  for (let index = count - 1; index >= 0; index -= step) indexes.unshift(index);
  return indexes;
}

/**
 * Quantos rótulos cabem no eixo (até 7) sem encostar: os das pontas encostam na borda e andam meia
 * largura para dentro, então a distância entre centros precisa de uma largura e meia mais a folga.
 */
export function axisFit(labels: string[], fontSize: number, span: number): number {
  const widest = Math.max(0, ...labels.map((label) => textWidth(label, fontSize)));
  const fitting = Math.floor(span / (widest * 1.5 + 8)) + 1;
  return Math.min(MAX_AXIS_LABELS, Math.max(2, fitting));
}

/** Linhas de grade em passo redondo (5, 10, 20…), no máximo 4 dentro da escala. */
export function gridTicks(low: number, high: number): number[] {
  const step = GRID_STEPS.find((candidate) => (high - low) / candidate <= 4) ?? 1000;
  const ticks: number[] = [];
  // `|| 0`: sem "-0" quando a escala começa abaixo do zero.
  for (let value = Math.ceil(low / step) * step || 0; value <= high; value += step) {
    ticks.push(value);
  }
  return ticks;
}

/** Rótulo do eixo centrado no ponto, ou encostado na borda quando passaria dela ("nov/25"). */
function axisAnchor(x: number, width: number, chartWidth: number): "start" | "middle" | "end" {
  if (x - width / 2 < 0) return "start";
  if (x + width / 2 > chartWidth) return "end";
  return "middle";
}

function lastValue(values: (number | null)[]): number | null {
  return values.findLast((value) => value !== null) ?? null;
}

/** Quem rendeu mais tem o rótulo em cima; o outro, embaixo, a pelo menos uma linha de distância. */
function placeLineLabels(
  portfolio: number | null,
  cdi: number | null,
  yOf: (value: number) => number,
  size: PerformanceChartSize,
) {
  const { fontSize, labelAbove, labelBelow, monthY, monthFontSize } = size;
  const clamp = (y: number) => Math.min(monthY - monthFontSize - 4, Math.max(fontSize + 2, y));
  if (portfolio === null) return { portfolioY: null, cdiY: null };
  if (cdi === null) return { portfolioY: clamp(yOf(portfolio) - labelAbove), cdiY: null };

  const isPortfolioOnTop = portfolio >= cdi;
  let topY = yOf(Math.max(portfolio, cdi)) - labelAbove;
  let bottomY = yOf(Math.min(portfolio, cdi)) + labelBelow;
  const lineHeight = fontSize * 1.4;
  if (bottomY - topY < lineHeight) {
    const middle = (topY + bottomY) / 2;
    topY = middle - lineHeight / 2;
    bottomY = middle + lineHeight / 2;
  }
  const [portfolioY, cdiY] = isPortfolioOnTop ? [topY, bottomY] : [bottomY, topY];
  return { portfolioY: clamp(portfolioY), cdiY: clamp(cdiY) };
}
