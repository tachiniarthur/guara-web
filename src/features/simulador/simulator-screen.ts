import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type * as z from "zod";

import { useSession } from "@/lib/session";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type {
  GoalSimulatorDtoOutput,
  RetirementSimulatorDtoOutput,
  SpendingCutSimulatorDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zGoalSimulatorDtoOutput,
  zRetirementSimulatorDtoOutput,
  zSpendingCutSimulatorDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiQuery, type ApiPath } from "@/lib/api-query";

import { prototypeGoal, prototypeRetirement, prototypeSpendingCut } from "./prototype";
import { toPremisesQuery, type Premises } from "./premises";

export type RetirementSimulation = RetirementSimulatorDtoOutput;
export type GoalSimulation = GoalSimulatorDtoOutput;
export type SpendingCutSimulation = SpendingCutSimulatorDtoOutput;
export type SimulationResult = RetirementSimulation["result"];
export type SimulationSummary = RetirementSimulation["summary"];
export type RangeControl = RetirementSimulation["controls"]["years"];
export type ChoiceControl = RetirementSimulation["controls"]["includes"];
export type RowsSection = RetirementSimulation["budget"];
export type TimelineSection = RetirementSimulation["milestones"];
export type CompositionSection = RetirementSimulation["composition"];

export const RETIREMENT_PATH = "/v1/screens/simulator/retirement";
const GOAL_PATH = "/v1/screens/simulator/goal";
const SPENDING_CUT_PATH = "/v1/screens/simulator/spending-cut";

/** Cada ajuste gera uma resposta nova: ela não precisa ficar muito tempo na memória. */
const ADJUSTED_CACHE_TIME = 60_000;

/** O que as três abas têm em comum: as premissas mexidas e a simulação que a API devolve. */
export type Simulator<Simulation, P> = {
  /** `undefined` até a primeira resposta. */
  simulation: Simulation | undefined;
  error: Error | null;
  /** Só o que a pessoa mudou; o resto vem de `simulation.controls`. */
  premises: Partial<P>;
  changePremises: (changes: Partial<P>) => void;
  /** Esperando o resultado das últimas mudanças (na tela, o anterior). */
  isRecalculating: boolean;
  /** O último ajuste não pôde ser calculado. */
  hasRecalculationFailed: boolean;
  /** Os números na tela não são os dos controles: recalculando ou o cálculo falhou. */
  isOutdated: boolean;
};

function useSimulator<Simulation, P extends Premises>({
  path,
  schema,
  prototype,
}: {
  path: ApiPath;
  schema: z.ZodType<Simulation>;
  prototype: Simulation;
}): Simulator<Simulation, P> {
  const { live } = useSession();
  const [premises, setPremises] = useState<Partial<P>>({});
  const query = toPremisesQuery(premises);
  const settledQuery = useDebouncedValue(query);
  const isAdjusted = settledQuery !== "";

  const initial = useQuery(apiQuery(path, schema, { enabled: live }));
  const adjusted = useQuery({
    ...apiQuery<Simulation>(`${path}?${settledQuery}`, schema, { enabled: live && isAdjusted }),
    // Fora da chave da API: não vai para a cópia do navegador nem é buscada de novo por mudanças
    // em outras telas.
    queryKey: ["simulation", path, settledQuery],
    gcTime: ADJUSTED_CACHE_TIME,
    placeholderData: (previous) => previous,
  });

  // Se um ajuste falhar, a tela segue no último que deu certo, não na simulação original.
  const [lastAdjusted, setLastAdjusted] = useState<Simulation>();
  if (adjusted.data !== undefined && adjusted.data !== lastAdjusted) setLastAdjusted(adjusted.data);

  const changePremises = (changes: Partial<P>) =>
    setPremises((current) => ({ ...current, ...changes }));
  if (!live) {
    return {
      simulation: prototype,
      error: null,
      premises,
      changePremises,
      isRecalculating: false,
      hasRecalculationFailed: false,
      isOutdated: false,
    };
  }
  const isRecalculating = query !== settledQuery || (isAdjusted && adjusted.isFetching);
  const hasRecalculationFailed = isAdjusted && adjusted.isError;
  return {
    simulation: (isAdjusted ? (adjusted.data ?? lastAdjusted) : undefined) ?? initial.data,
    error: initial.data ? null : initial.error,
    premises,
    changePremises,
    isRecalculating,
    hasRecalculationFailed,
    isOutdated: isRecalculating || hasRecalculationFailed,
  };
}

export type RetirementPremises = {
  years: number;
  monthlyIncomeCents: number;
  investedCents: number;
  realReturnPct: number;
  withdrawalPct: number;
  includes: string[];
};

export function useRetirementSimulator() {
  return useSimulator<RetirementSimulation, RetirementPremises>({
    path: RETIREMENT_PATH,
    schema: zRetirementSimulatorDtoOutput,
    prototype: prototypeRetirement,
  });
}

export type GoalPremises = {
  name: string;
  costCents: number;
  months: number;
  savedCents: number;
  placeId: string;
};

export function useGoalSimulator() {
  return useSimulator<GoalSimulation, GoalPremises>({
    path: GOAL_PATH,
    schema: zGoalSimulatorDtoOutput,
    prototype: prototypeGoal,
  });
}

export type SpendingCutPremises = {
  sourceId: string;
  percent: number;
  realReturnPct: number;
  destinationId: string;
};

export function useSpendingCutSimulator() {
  return useSimulator<SpendingCutSimulation, SpendingCutPremises>({
    path: SPENDING_CUT_PATH,
    schema: zSpendingCutSimulatorDtoOutput,
    prototype: prototypeSpendingCut,
  });
}
