import { ProgressBar } from "@/components/ui/progress-bar";

import type { MonthForecastData } from "../spending-screen";

/**
 * "Previsão do mês" (Gastos): para onde o mês caminha no ritmo atual, com o que já saiu, a média
 * por dia e a comparação com o mês anterior. Num mês fechado, o total dele contra a média.
 */
export function MonthForecast({ forecast }: { forecast: MonthForecastData }) {
  const { averageComparison } = forecast;
  return (
    <div className="flex grow flex-col gap-4">
      <div className="flex flex-col gap-1">
        <strong className="font-display text-30 leading-tight font-extrabold tabular-nums">
          {forecast.headline.formatted}
        </strong>
        <span className="text-14 text-mist">
          {forecast.caption}
          {averageComparison && (
            <>
              {" · "}
              <span className={averageComparison.isAbove ? "text-tucano" : "text-folha"}>
                {averageComparison.label}
              </span>{" "}
              ({averageComparison.average.formatted})
            </>
          )}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <ProgressBar
          value={forecast.elapsedPct}
          tone="arara"
          height={8}
          label={`${forecast.elapsedLabel} do mês`}
        />
        <span className="text-12 text-caption">{forecast.progressLabel}</span>
      </div>
      <dl className="m-0 flex flex-col">
        {forecast.rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 text-14 last:border-b-0"
          >
            <dt className="text-mist">{row.label}</dt>
            <dd className="m-0 font-bold whitespace-nowrap tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
