"use client";

import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { formatWhole } from "@/lib/format";

import { formatYearlyRate, formatYears } from "../premises";
import { useRetirementSimulator, type RetirementSimulation } from "../simulator-screen";
import { AskGuaraCard } from "./ask-guara-card";
import { CompositionCard, RowsCard, TimelineCard } from "./detail-cards";
import { ChoicePremise, MoneyPremise, RangePremise } from "./premise-controls";
import { PremisesCard } from "./premises-card";
import { ResultCard } from "./result-card";
import { SaveSimulationButton } from "./save-simulation-button";
import { SimulatorFrame, SimulatorLayout, SimulatorPending } from "./simulator-frame";
import { TurnIntoGoalButton } from "./turn-into-goal-button";

const LEGEND = { projected: "Patrimônio projetado", deposited: "Só o que você aportou" };

/** Simulador: aposentadoria. */
export function RetirementSimulator() {
  const simulator = useRetirementSimulator();
  const { simulation, error } = simulator;
  return (
    <SimulatorFrame kind="retirement">
      {simulation ? (
        <SimulatorLayout
          premises={<RetirementPremisesCard {...simulator} simulation={simulation} />}
          result={
            <ResultCard
              result={simulation.result}
              accent="arara"
              legend={LEGEND}
              isRecalculating={simulator.isRecalculating}
              hasRecalculationFailed={simulator.hasRecalculationFailed}
              actions={
                <>
                  <TurnIntoGoalButton
                    draft={simulation.goalDraft}
                    isOutdated={simulator.isOutdated}
                  />
                  <SaveSimulationButton
                    kind="retirement"
                    save={simulation.save}
                    request={null}
                    isOutdated={simulator.isOutdated}
                  />
                </>
              }
            />
          }
          details={[
            <TimelineCard key="milestones" section={simulation.milestones} accent="arara" />,
            <CompositionCard key="composition" section={simulation.composition} accent="arara" />,
            <RowsCard key="alternatives" section={simulation.alternatives} />,
          ]}
          closing={
            <RowsCard section={simulation.budget}>
              <ButtonLink href="/simulador/corte" variant="secondary">
                <Icon name="scissors" size={18} />
                <span>Ver onde cortar</span>
              </ButtonLink>
            </RowsCard>
          }
          questions={<AskGuaraCard questions={simulation.questions} />}
        />
      ) : (
        <SimulatorPending error={error} />
      )}
    </SimulatorFrame>
  );
}

function RetirementPremisesCard({
  simulation: { controls, summary },
  premises,
  changePremises,
}: Pick<ReturnType<typeof useRetirementSimulator>, "premises" | "changePremises"> & {
  simulation: RetirementSimulation;
}) {
  const includes = premises.includes ?? controls.includes.selectedIds;
  const toggleInclude = (id: string) =>
    changePremises({
      includes: includes.includes(id) ? includes.filter((item) => item !== id) : [...includes, id],
    });
  return (
    <PremisesCard summary={summary}>
      <RangePremise
        label="Prazo"
        control={controls.years}
        value={premises.years}
        formatValue={formatYears}
        onChange={(years) => changePremises({ years })}
      />
      <RangePremise
        label="Renda mensal desejada"
        control={controls.monthlyIncome}
        value={premises.monthlyIncomeCents}
        formatValue={formatWhole}
        onChange={(monthlyIncomeCents) => changePremises({ monthlyIncomeCents })}
      />
      <MoneyPremise
        label="Já investido"
        control={controls.invested}
        onChange={(investedCents) => changePremises({ investedCents })}
      />
      <RangePremise
        label="Rentabilidade real"
        control={controls.realReturn}
        value={premises.realReturnPct}
        formatValue={formatYearlyRate}
        onChange={(realReturnPct) => changePremises({ realReturnPct })}
      />
      <RangePremise
        label="Taxa de retirada"
        control={controls.withdrawal}
        value={premises.withdrawalPct}
        formatValue={formatYearlyRate}
        onChange={(withdrawalPct) => changePremises({ withdrawalPct })}
      />
      <ChoicePremise
        label="Incluir na conta"
        control={controls.includes}
        selectedIds={includes}
        onToggle={toggleInclude}
      />
      <p className="m-0 text-12 text-caption">{controls.includesNote}</p>
    </PremisesCard>
  );
}
