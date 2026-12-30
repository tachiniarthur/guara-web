import type { PerformancePeriod } from "./investments-screen";

/** Os períodos do gráfico de rentabilidade: a etiqueta do botão e o período por extenso. */
export const PERFORMANCE_PERIODS: { value: PerformancePeriod; label: string; text: string }[] = [
  { value: "6m", label: "6M", text: "em 6 meses" },
  { value: "12m", label: "12M", text: "em 12 meses" },
  { value: "all", label: "Tudo", text: "desde o início" },
];

/** O título do período enquanto a resposta dele não chega. */
export function performanceTitle(period: PerformancePeriod): string {
  const text = PERFORMANCE_PERIODS.find(({ value }) => value === period)?.text;
  return text ? `Rentabilidade ${text}` : "Rentabilidade";
}
