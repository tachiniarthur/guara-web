"use client";

import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

import { formatYearlyRate } from "../premises";
import { useSpendingCutSimulator, type SpendingCutSimulation } from "../simulator-screen";
import { AskGuaraCard } from "./ask-guara-card";
import { RowsCard, TimelineCard } from "./detail-cards";
import { ChoicePremise, RangePremise } from "./premise-controls";
import { PremisesCard } from "./premises-card";
import { ResultCard } from "./result-card";
import { SaveSimulationButton } from "./save-simulation-button";
import { SimulatorFrame, SimulatorLayout, SimulatorPending } from "./simulator-frame";
import { TipBlock } from "./simulator-panel";

const LEGEND = {
  projected: "Economia investida",
  deposited: "Só a economia, sem rendimento",
};

const formatPercent = (percent: number) => `${percent}%`;

/** Simulador: cortar um gasto. */
export function SpendingCutSimulator() {
  const simulator = useSpendingCutSimulator();
  const { simulation, error } = simulator;
  return (
    <SimulatorFrame kind="spending_cut">
      {simulation ? (
        <SimulatorLayout
          premises={<SpendingCutPremisesCard {...simulator} simulation={simulation} />}
          result={
            <ResultCard
              result={simulation.result}
              accent="folha"
              legend={LEGEND}
              isRecalculating={simulator.isRecalculating}
              hasRecalculationFailed={simulator.hasRecalculationFailed}
              actions={
                <>
                  <ButtonLink href="/alertas/novo-teto" variant="light">
                    <Icon name="flag" size={18} />
                    <span>{simulation.createBudgetLabel}</span>
                  </ButtonLink>
                  <SaveSimulationButton
                    kind="spending_cut"
                    save={simulation.save}
                    request={simulation.save.request}
                    isOutdated={simulator.isOutdated}
                  />
                </>
              }
            />
          }
          details={[
            <RowsCard key="horizons" section={simulation.horizons} />,
            <RowsCard key="goalEffects" section={simulation.goalEffects} />,
            <RowsCard
              key="otherCuts"
              section={simulation.otherCuts}
              tipIcon="scissors"
              tipColor="var(--guara-folha)"
            />,
          ]}
          closing={<TimelineCard section={simulation.howItWorks} accent="folha" hasWideLabels />}
          questions={<AskGuaraCard questions={simulation.questions} />}
        />
      ) : (
        <SimulatorPending error={error} />
      )}
    </SimulatorFrame>
  );
}

function SpendingCutPremisesCard({
  simulation: { controls, summary },
  premises,
  changePremises,
}: Pick<ReturnType<typeof useSpendingCutSimulator>, "premises" | "changePremises"> & {
  simulation: SpendingCutSimulation;
}) {
  return (
    <PremisesCard summary={summary}>
      <ChoicePremise
        label="Gasto para cortar"
        control={controls.source}
        selectedIds={premises.sourceId === undefined ? undefined : [premises.sourceId]}
        onToggle={(sourceId) => changePremises({ sourceId })}
      />
      <TipBlock icon="target" iconColor="#E0935A" parts={controls.sourceTip} />
      <RangePremise
        label="Quanto cortar"
        control={controls.percent}
        value={premises.percent}
        formatValue={formatPercent}
        onChange={(percent) => changePremises({ percent })}
      />
      <RangePremise
        label="Rendimento da economia"
        control={controls.realReturn}
        value={premises.realReturnPct}
        formatValue={formatYearlyRate}
        onChange={(realReturnPct) => changePremises({ realReturnPct })}
      />
      <ChoicePremise
        label="Para onde vai a economia"
        control={controls.destination}
        selectedIds={premises.destinationId === undefined ? undefined : [premises.destinationId]}
        onToggle={(destinationId) => changePremises({ destinationId })}
      />
    </PremisesCard>
  );
}
