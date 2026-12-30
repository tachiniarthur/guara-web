import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as z from "zod";

import type {
  BudgetDetailScreenDtoOutput,
  BudgetsScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import { zBudgetDetailScreenDtoOutput, zBudgetsScreenDtoOutput } from "@/lib/api-contract/zod.gen";
import { apiRequest } from "@/lib/api";
import { apiQuery, markApiStale } from "@/lib/api-query";
import { isUuid } from "@/lib/uuid";

import type { SpendingScreenData } from "./spending-screen";

/** Teto de uma categoria no mês, como a barra com os avisos mostra. */
export type BudgetProgress = SpendingScreenData["budgets"][number];
export type BudgetMark = BudgetProgress["marks"][number];
export type BudgetsScreenData = BudgetsScreenDtoOutput;
export type BudgetRow = BudgetsScreenData["items"][number];
export type BudgetSituation = BudgetRow["situation"];
export type BudgetDetailData = BudgetDetailScreenDtoOutput;

const BUDGETS_SCREEN_PATH = "/v1/screens/budgets";

/** Os tetos do mês atual. */
export function useBudgetsScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(BUDGETS_SCREEN_PATH, zBudgetsScreenDtoOutput, { enabled }));
}

/** Um teto: histórico, avisos e os lançamentos que contaram. */
export function useBudgetDetail(id: string, { enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery(`${BUDGETS_SCREEN_PATH}/${id}`, zBudgetDetailScreenDtoOutput, {
      enabled: enabled && isUuid(id),
    }),
  );
}

export function useRemoveBudget(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest(`/v1/budgets/${id}`, z.undefined(), { method: "DELETE" }),
    // Sem buscar agora: a página do teto excluído ainda está aberta e pediria um 404.
    onSuccess: () => markApiStale(client, "/v1/budgets", "/v1/dashboard"),
  });
}
