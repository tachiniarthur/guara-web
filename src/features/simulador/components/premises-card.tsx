import type { ReactNode } from "react";

import { PanelHeader } from "@/components/ui/panel";

import type { SimulationSummary } from "../simulator-screen";
import { SimulatorPanel } from "./simulator-panel";

/** Premissas da simulação: os controles e o resumo no rodapé. */
export function PremisesCard({
  summary,
  children,
}: {
  summary: SimulationSummary;
  children: ReactNode;
}) {
  return (
    <SimulatorPanel>
      <PanelHeader
        title="Premissas"
        subtitle="Mexa e o resultado é recalculado"
        titleClassName="text-18"
      />
      {children}
      <div className="mt-auto flex flex-col gap-2 rounded-tile bg-field px-4 py-3.5">
        <span className="text-12 font-bold tracking-[0.06em] text-caption uppercase">Resumo</span>
        {summary.map((item) => (
          <div key={item.label} className="flex justify-between gap-3 text-14">
            <span className="text-mist">{item.label}</span>
            <strong className="text-right">{item.value}</strong>
          </div>
        ))}
      </div>
    </SimulatorPanel>
  );
}
