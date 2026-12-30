import type { ReactNode } from "react";

import { ChartFit } from "@/components/charts/chart-fit";
import { OpenChat } from "@/components/chat/open-chat";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PanelHeader } from "@/components/ui/panel";
import { TextParts } from "@/components/ui/text-parts";
import { guara } from "@/features/guara/identity";
import { cn } from "@/lib/utils";

import type { SimulationResult } from "../simulator-screen";
import { ProjectionChart } from "./projection-chart";
import { SimulatorPanel, type SimulatorAccent } from "./simulator-panel";

/** Resultado: valor principal, gráfico da projeção, cenários e ações. */
export function ResultCard({
  result,
  accent,
  legend,
  isRecalculating,
  hasRecalculationFailed,
  actions,
}: {
  result: SimulationResult;
  accent: SimulatorAccent;
  /** O nome das duas linhas do gráfico. */
  legend: { projected: string; deposited: string };
  isRecalculating: boolean;
  hasRecalculationFailed: boolean;
  actions: ReactNode;
}) {
  return (
    <SimulatorPanel aria-busy={isRecalculating}>
      <PanelHeader title={result.title} subtitle={result.subtitle} titleClassName="text-20" />
      <div className="flex flex-col gap-1">
        <span role="status" className="text-14 text-mist">
          {isRecalculating ? "Recalculando…" : result.monthlyLabel}
        </span>
        <span className="flex items-baseline gap-1.5">
          <span className="font-display text-38 leading-[1.05] font-extrabold tracking-[-0.02em] tabular-nums @tab:text-44">
            {result.monthly.formatted}
          </span>
          {result.monthly.cents !== null && <span className="text-15 text-mist">/mês</span>}
        </span>
        <span className="text-14 text-mist">
          <TextParts parts={result.detail} />
        </span>
        {hasRecalculationFailed && (
          <span role="alert" className="text-13 text-urucum">
            Não deu para recalcular agora. Os números são os da última conta.
          </span>
        )}
      </div>
      {result.chart ? (
        <ResultChart result={result} chart={result.chart} accent={accent} legend={legend} />
      ) : (
        <p className="m-0 rounded-tile bg-field px-4 py-3.5 text-14 leading-[1.55] text-mist">
          {result.emptyMessage}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {actions}
        <OpenChat
          fresh
          className={cn(buttonVariants({ variant: "ghost", size: "md" }), "hover:bg-transparent")}
        >
          <Icon name="chat" size={18} />
          <span>Conversar com o {guara.curto}</span>
        </OpenChat>
      </div>
      <p className="m-0 text-12 text-caption">{result.disclaimer}</p>
    </SimulatorPanel>
  );
}

/** Gráfico da projeção, legenda e cenários. */
function ResultChart({
  result,
  chart,
  accent,
  legend,
}: {
  result: SimulationResult;
  chart: NonNullable<SimulationResult["chart"]>;
  accent: SimulatorAccent;
  legend: { projected: string; deposited: string };
}) {
  return (
    <>
      <ChartFit
        narrow={<ProjectionChart variant="mobile" chart={chart} accent={accent} />}
        medium={<ProjectionChart variant="tablet" chart={chart} accent={accent} />}
        wide={<ProjectionChart variant="desktop" chart={chart} accent={accent} />}
      />
      <div className="flex flex-wrap gap-x-4.5 gap-y-2 text-13 text-mist">
        <LegendItem label={legend.projected} color={`var(--guara-${accent})`} />
        <LegendItem label={legend.deposited} color="var(--guara-caption)" isDashed />
        {chart.goal && <LegendItem label="Meta" color="var(--guara-tucano)" isDashed />}
      </div>
      {result.scenarios.length > 0 && (
        <div role="group" aria-label="Cenários" className="grid grid-cols-3 gap-2">
          {result.scenarios.map((scenario) => (
            <div
              key={scenario.name}
              className={cn(
                "flex min-w-0 flex-col gap-0.5 rounded-tile px-3.5 py-3",
                scenario.isCurrent ? "border-2 border-sand" : "border border-line",
              )}
            >
              <span className="text-13 font-bold">{scenario.name}</span>
              <span className="text-12 text-caption">{scenario.detail}</span>
              <span className="font-display text-18 font-bold tabular-nums">{scenario.value}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function LegendItem({
  label,
  color,
  isDashed = false,
}: {
  label: string;
  color: string;
  isDashed?: boolean;
}) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className={cn("w-4.5", isDashed ? "border-t-2 border-dashed" : "h-[3px] rounded-[2px]")}
        style={isDashed ? { borderColor: color } : { background: color }}
      />
      {label}
    </span>
  );
}
