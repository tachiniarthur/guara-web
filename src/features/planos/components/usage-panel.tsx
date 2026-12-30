import { Panel, PanelHeader } from "@/components/ui/panel";
import { barWidth } from "@/lib/bar-width";
import { cn } from "@/lib/utils";

import type { CurrentPlan } from "../plans-screen";

/** Uso do plano atual: bancos conectados e perguntas ao Guará no mês. */
export function UsagePanel({
  plan: { planName, renewalLabel, banks, questions },
}: {
  plan: CurrentPlan;
}) {
  return (
    <Panel className="p-5">
      <PanelHeader
        title={`Seu uso no plano ${planName}`}
        subtitle={renewalLabel}
        titleClassName="text-18 tracking-normal"
      />
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grow text-14 text-mist">Bancos conectados</span>
          <strong>{banks.label}</strong>
        </div>
        <div role="img" aria-label={`${banks.label} bancos`} className="flex h-2 gap-1">
          {Array.from({ length: banks.limit }, (_, index) => (
            <span
              key={index}
              className={cn("flex-1 rounded-[4px]", index < banks.used ? "bg-folha" : "bg-line")}
            />
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <span className="grow text-14 text-mist">{`Perguntas ao Guará em ${questions.monthName}`}</span>
          <strong>{questions.label}</strong>
        </div>
        <div aria-hidden="true" className="relative h-2 rounded-[4px] bg-shade">
          <div
            className="h-2 origin-left animate-grow-x rounded-[4px] bg-arara"
            style={{ width: barWidth(questions.usedPct) }}
          />
        </div>
      </div>
    </Panel>
  );
}
