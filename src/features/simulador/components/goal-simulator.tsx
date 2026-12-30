"use client";

import { formatWhole } from "@/lib/format";

import { formatMonths } from "../premises";
import { useGoalSimulator, type GoalSimulation } from "../simulator-screen";
import { AskGuaraCard } from "./ask-guara-card";
import { CompositionCard, RowsCard, TimelineCard } from "./detail-cards";
import { ChoicePremise, MoneyPremise, RangePremise, TextPremise } from "./premise-controls";
import { PremisesCard } from "./premises-card";
import { ResultCard } from "./result-card";
import { SaveSimulationButton } from "./save-simulation-button";
import { SimulatorFrame, SimulatorLayout, SimulatorPending } from "./simulator-frame";
import { TurnIntoGoalButton } from "./turn-into-goal-button";

const LEGEND = { projected: "Guardado com rendimento", deposited: "Só o que você guardou" };
/** O limite do nome na API. */
const NAME_MAX_LENGTH = 80;

/** Simulador: juntar para um objetivo. */
export function GoalSimulator() {
  const simulator = useGoalSimulator();
  const { simulation, error } = simulator;
  return (
    <SimulatorFrame kind="goal">
      {simulation ? (
        <SimulatorLayout
          premises={<GoalPremisesCard {...simulator} simulation={simulation} />}
          result={
            <ResultCard
              result={simulation.result}
              accent="folha"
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
                    kind="goal"
                    save={simulation.save}
                    request={simulation.save.request}
                    isOutdated={simulator.isOutdated}
                  />
                </>
              }
            />
          }
          details={[
            <TimelineCard key="milestones" section={simulation.milestones} accent="folha" />,
            <CompositionCard key="composition" section={simulation.composition} accent="folha" />,
            <RowsCard key="alternatives" section={simulation.alternatives} />,
          ]}
          closing={<RowsCard section={simulation.goals} tipColor="var(--guara-tucano)" />}
          questions={<AskGuaraCard questions={simulation.questions} />}
        />
      ) : (
        <SimulatorPending error={error} />
      )}
    </SimulatorFrame>
  );
}

function GoalPremisesCard({
  simulation: { controls, summary },
  premises,
  changePremises,
}: Pick<ReturnType<typeof useGoalSimulator>, "premises" | "changePremises"> & {
  simulation: GoalSimulation;
}) {
  return (
    <PremisesCard summary={summary}>
      <TextPremise
        label="Objetivo"
        value={premises.name ?? controls.name}
        maxLength={NAME_MAX_LENGTH}
        onChange={(name) => changePremises({ name })}
      />
      <RangePremise
        label="Quanto custa"
        control={controls.cost}
        value={premises.costCents}
        formatValue={formatWhole}
        onChange={(costCents) => changePremises({ costCents })}
      />
      <RangePremise
        label="Prazo"
        control={controls.months}
        value={premises.months}
        formatValue={formatMonths}
        onChange={(months) => changePremises({ months })}
      />
      <MoneyPremise
        label="Já guardado"
        control={controls.saved}
        onChange={(savedCents) => changePremises({ savedCents })}
      />
      <ChoicePremise
        label="Onde guardar"
        control={controls.place}
        selectedIds={premises.placeId === undefined ? undefined : [premises.placeId]}
        onToggle={(placeId) => changePremises({ placeId })}
      />
      <p className="m-0 text-12 text-caption">{controls.placeNote}</p>
    </PremisesCard>
  );
}
