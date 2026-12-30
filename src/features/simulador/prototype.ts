import {
  zGoalSimulatorDtoOutput,
  zRetirementSimulatorDtoOutput,
  zSpendingCutSimulatorDtoOutput,
} from "@/lib/api-contract/zod.gen";
import type { SavedSimulation } from "@/stores/saved-simulations";

import responses from "./prototype.json";

/**
 * Protótipo (sem API): respostas da API com os números do design. Os controles mexem, mas o
 * resultado fica o do design, porque quem calcula é a API.
 */
export const prototypeRetirement = zRetirementSimulatorDtoOutput.parse(responses.retirement);
export const prototypeGoal = zGoalSimulatorDtoOutput.parse(responses.goal);
export const prototypeSpendingCut = zSpendingCutSimulatorDtoOutput.parse(responses.spendingCut);

export const PROTOTYPE_SAVED: SavedSimulation[] = [
  {
    id: "aposentadoria-55",
    kind: "retirement",
    kindLabel: "Aposentadoria",
    name: "Aposentadoria aos 55",
    value: "R$ 5.640/mês",
    summary: "para R$ 10.000 de renda em 2051",
    savedLabel: "Salva em 23/09/2026",
  },
  {
    id: "japao",
    kind: "goal",
    kindLabel: "Objetivo",
    name: "Viagem para o Japão",
    value: "R$ 1.310/mês",
    summary: "R$ 30.000 em abril de 2028",
    savedLabel: "Salva em 23/09/2026 · virou meta",
  },
  {
    id: "transporte",
    kind: "spending_cut",
    kindLabel: "Corte de gasto",
    name: "Cortar transporte por app",
    value: "R$ 312/mês",
    summary: "R$ 46 mil em 10 anos",
    savedLabel: "Salva em 20/09/2026",
  },
  {
    id: "aposentadoria-60",
    kind: "retirement",
    kindLabel: "Aposentadoria",
    name: "Aposentadoria aos 60",
    value: "R$ 4.150/mês",
    summary: "mesma renda, 5 anos depois",
    savedLabel: "Salva em 12/09/2026",
  },
];
