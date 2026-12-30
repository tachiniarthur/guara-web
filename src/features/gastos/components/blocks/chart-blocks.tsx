import { chartColors } from "@/components/charts/primitives";

import type { SpendingScreenData } from "../../spending-screen";
import type { LegendItem } from "../chart-legend";
import { MonthlySpendingChart } from "../monthly-chart";
import { SpendingPaceChart } from "../pace-chart";
import { WeekdaySpendingChart } from "../weekday-chart";
import { ChartBlock } from "./chart-block";

export type SpendingBlockProps = { screen: SpendingScreenData; hasFailed: boolean };

const PREVIOUS_COLOR = "#93A198";
const AVERAGE_COLOR = "#BDC6BE";

/** Gasto acumulado no mês, dia a dia, contra o mês anterior. */
export function PaceBlock({ screen, hasFailed }: SpendingBlockProps) {
  const { pace, isClosed } = screen;
  const legend: LegendItem[] = [{ label: pace.current.label, color: chartColors.outflow }];
  if (pace.previous) {
    legend.push({ label: pace.previous.label, color: PREVIOUS_COLOR, dashed: true });
  }
  return (
    <ChartBlock
      id="g-ritmo"
      title="Ritmo do mês"
      subtitle="Gasto acumulado dia a dia"
      legend={legend}
      narrow={<SpendingPaceChart variant="narrow" pace={pace} isClosed={isClosed} />}
      wide={<SpendingPaceChart variant="wide" pace={pace} isClosed={isClosed} />}
      footer={pace.footer}
      hasFailed={hasFailed}
    />
  );
}

/** Total gasto nos últimos 6 meses, com a média e a previsão do mês atual. */
export function MonthlyBlock({ screen, hasFailed }: SpendingBlockProps) {
  const { monthly, isClosed, month } = screen;
  const legend: LegendItem[] = [
    { label: "Gasto no mês", color: chartColors.outflow },
    { label: monthly.averageLabel, color: AVERAGE_COLOR, dashed: true },
  ];
  // Mês fechado não tem previsão.
  if (monthly.projected) {
    legend.push({ label: monthly.projectedLabel, color: chartColors.outflow, dashed: true });
  }
  return (
    <ChartBlock
      id="g-meses"
      title={isClosed ? `6 meses até ${month.name}` : "Últimos 6 meses"}
      subtitle="Total gasto por mês"
      legend={legend}
      narrow={<MonthlySpendingChart variant="narrow" monthly={monthly} />}
      wide={<MonthlySpendingChart variant="wide" monthly={monthly} />}
      footer={monthly.footer}
      hasFailed={hasFailed}
    />
  );
}

/** Gasto médio em cada dia da semana. */
export function WeekdayBlock({ screen, hasFailed }: SpendingBlockProps) {
  const { weekdays, isClosed, month } = screen;
  const subtitle = isClosed
    ? `Gasto médio por dia nos 3 meses antes de ${month.name}`
    : "Gasto médio por dia nos últimos 3 meses";
  return (
    <ChartBlock
      title="Por dia da semana"
      subtitle={hasFailed ? undefined : subtitle}
      narrow={<WeekdaySpendingChart variant="narrow" weekdays={weekdays} />}
      wide={<WeekdaySpendingChart variant="wide" weekdays={weekdays} />}
      footer={weekdays.footer}
      hasFailed={hasFailed}
    />
  );
}
