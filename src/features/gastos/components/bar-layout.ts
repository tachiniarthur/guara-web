/** Altura natural dos gráficos de Gastos (viewBox) e linha de base das barras nela. */
export const CHART_HEIGHT = 230;
export const CHART_BASE = 190;
/** Altura dos rótulos do eixo de baixo. */
export const AXIS_LABEL_Y = 208;
/** Abaixo desta largura (px), o gráfico encolhe por inteiro em vez de apertar a área. */
export const MIN_CHART_WIDTH = 300;

export type ChartSize = { width: number; height: number };
export type BarVariant = "wide" | "narrow";

export const barChartWidth = (variant: BarVariant) => (variant === "wide" ? 540 : 360);

type BarDesign = { x0: number; bar: number };

/** Posição das barras: a largura da barra acompanha a da faixa de cada uma. */
export function barLayout({
  variant,
  width,
  count,
  wide,
  narrow,
}: {
  variant: BarVariant;
  width: number;
  count: number;
  wide: BarDesign;
  narrow: BarDesign;
}) {
  const natural = variant === "wide" ? wide : narrow;
  const { x0 } = natural;
  const x1 = width - (variant === "wide" ? 20 : 8);
  const slot = (x1 - x0) / count;
  // A barra guarda a proporção do design dentro da faixa (sem ficar fina num bloco largo).
  const naturalSlot = ((variant === "wide" ? 520 : 352) - x0) / count;
  const bar = Math.min(56, Math.max(14, (natural.bar / naturalSlot) * slot));
  const shift = variant === "wide" ? 0 : -2;
  return {
    x0,
    x1,
    bar,
    slot,
    barX: (i: number) => x0 + i * slot + (slot - bar) / 2 + shift,
  };
}
