import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as z from "zod";

import { apiRequest } from "@/lib/api";
import type {
  PlannedExpensesScreenDtoOutput,
  PlannedExpenseSuggestionsScreenDtoOutput,
  SpendingProjectionScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zPlannedExpensesScreenDtoOutput,
  zPlannedExpenseSuggestionsScreenDtoOutput,
  zSpendingProjectionScreenDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiQuery, invalidateApi } from "@/lib/api-query";

import type { PlannedExpenseInput } from "./planned-expense-input";

/**
 * Gastos futuros: o que a pessoa cadastra (parcela do carro até 2031), as sugestões de gasto
 * recorrente e a previsão dos gastos fixos dos meses depois do atual. O mês atual nunca é
 * projetado.
 */

export type PlannedExpenseItem = PlannedExpensesScreenDtoOutput["items"][number];
export type SuggestedExpense = PlannedExpenseSuggestionsScreenDtoOutput["items"][number];
export type SpendingProjection = SpendingProjectionScreenDtoOutput;
export type ProjectedMonth = SpendingProjection["months"][number];

/** Quantos meses depois do atual a previsão cobre (o seletor de mês usa o mesmo número). */
export const PROJECTION_MONTHS = 12;

const PLANNED_EXPENSES_PATH = "/v1/planned-expenses";
const SCREEN_PATH = "/v1/screens/planned-expenses";
/** A detecção lê 12 meses de lançamentos e muda pouco no dia. */
const SUGGESTIONS_STALE_TIME = 30 * 60_000;

export function usePlannedExpenses({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(SCREEN_PATH, zPlannedExpensesScreenDtoOutput, { enabled }));
}

export function useSuggestedExpenses({ enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery(`${SCREEN_PATH}/suggestions`, zPlannedExpenseSuggestionsScreenDtoOutput, {
      enabled,
      staleTime: SUGGESTIONS_STALE_TIME,
    }),
  );
}

export function useSpendingProjection({ enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery(`${SCREEN_PATH}/projection`, zSpendingProjectionScreenDtoOutput, { enabled }),
  );
}

function useRefreshPlannedExpenses() {
  const client = useQueryClient();
  return () => invalidateApi(client, PLANNED_EXPENSES_PATH);
}

export function useCreatePlannedExpense() {
  return useMutation({
    mutationFn: (body: PlannedExpenseInput) =>
      apiRequest(PLANNED_EXPENSES_PATH, z.unknown(), { method: "POST", body }),
    onSuccess: useRefreshPlannedExpenses(),
  });
}

/** Aceita uma sugestão: ela vira gasto futuro a partir do próximo mês. */
export function useAcceptSuggestion() {
  return useMutation({
    mutationFn: ({
      suggestion,
      endMonth,
    }: {
      suggestion: SuggestedExpense;
      endMonth: string | null;
    }) =>
      apiRequest(PLANNED_EXPENSES_PATH, z.unknown(), {
        method: "POST",
        body: {
          name: suggestion.name,
          amountCents: suggestion.amount.cents,
          endMonth,
          merchantKey: suggestion.key,
        },
      }),
    onSuccess: useRefreshPlannedExpenses(),
  });
}

/** "Não é fixo": a sugestão não volta. */
export function useDismissSuggestion() {
  return useMutation({
    mutationFn: (merchantKey: string) =>
      apiRequest(`${PLANNED_EXPENSES_PATH}/suggestions/dismiss`, z.unknown(), {
        method: "POST",
        body: { merchantKey },
      }),
    onSuccess: useRefreshPlannedExpenses(),
  });
}

export function useUpdatePlannedExpense(id: string) {
  return useMutation({
    mutationFn: (body: PlannedExpenseInput) =>
      apiRequest(`${PLANNED_EXPENSES_PATH}/${id}`, z.unknown(), { method: "PATCH", body }),
    onSuccess: useRefreshPlannedExpenses(),
  });
}

export function useDeletePlannedExpense(id: string) {
  return useMutation({
    mutationFn: () =>
      apiRequest(`${PLANNED_EXPENSES_PATH}/${id}`, z.unknown(), { method: "DELETE" }),
    onSuccess: useRefreshPlannedExpenses(),
  });
}
