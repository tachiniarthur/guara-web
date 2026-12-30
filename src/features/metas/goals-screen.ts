import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { apiRequest } from "@/lib/api";
import type {
  GoalPreviewDtoOutput,
  GoalScreenDtoOutput,
  GoalsScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zGoalPositionOptionsDtoOutput,
  zGoalPreviewDtoOutput,
  zGoalScreenDtoOutput,
  zGoalsScreenDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiKey, apiQuery, invalidateApi, markApiStale, type ApiPath } from "@/lib/api-query";
import { isUuid } from "@/lib/uuid";

import type { GoalInput } from "./goal-input";

export type GoalsScreenData = GoalsScreenDtoOutput;
export type GoalView = GoalScreenDtoOutput;
export type GoalStatus = GoalView["status"];
export type GoalPreview = GoalPreviewDtoOutput;

export const GOALS_SCREEN_PATH = "/v1/screens/goals";

/** O que aparece as metas também fora das rotas por tela. */
const AFFECTED_PATHS: ApiPath[] = ["/v1/goals", "/v1/dashboard"];

const createdGoalSchema = z.object({ id: z.string() });

/** As metas, o resumo e o uso do plano. */
export function useGoalsScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(GOALS_SCREEN_PATH, zGoalsScreenDtoOutput, { enabled }));
}

/**
 * Uma meta. Vindo da lista, a página abre na hora com a meta que a lista já trouxe e atualiza por
 * trás. Só id de verdade vira chamada.
 */
export function useGoal(id: string, { enabled }: { enabled: boolean }) {
  const client = useQueryClient();
  return useQuery({
    ...apiQuery(`${GOALS_SCREEN_PATH}/${id}`, zGoalScreenDtoOutput, {
      enabled: enabled && isUuid(id),
    }),
    placeholderData: () => findListedGoal(client, id),
  });
}

function findListedGoal(client: QueryClient, id: string): GoalView | undefined {
  const list = zGoalsScreenDtoOutput.safeParse(client.getQueryData(apiKey(GOALS_SCREEN_PATH)));
  return list.success ? list.data.goals.find((goal) => goal.id === id) : undefined;
}

/** As posições da carteira que podem contar para uma meta. */
export function useGoalPositionOptions() {
  return useQuery(apiQuery(`${GOALS_SCREEN_PATH}/position-options`, zGoalPositionOptionsDtoOutput));
}

/** Quanto falta e quanto dá por mês, com o que já foi preenchido. `null`: ainda falta algo. */
export function useGoalPreview(query: string | null, { enabled }: { enabled: boolean }) {
  return useQuery({
    ...apiQuery(`${GOALS_SCREEN_PATH}/preview?${query ?? ""}`, zGoalPreviewDtoOutput, {
      enabled: enabled && query !== null,
    }),
    // Ao mudar um campo, a prévia anterior fica até a nova chegar.
    placeholderData: (previous) => previous,
  });
}

export function useCreateGoal() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: GoalInput) =>
      apiRequest("/v1/goals", createdGoalSchema, { method: "POST", body }),
    onSuccess: () => invalidateApi(client, ...AFFECTED_PATHS),
  });
}

export function useUpdateGoal(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<GoalInput>) =>
      apiRequest(`/v1/goals/${id}`, createdGoalSchema, { method: "PATCH", body }),
    onSuccess: () => invalidateApi(client, ...AFFECTED_PATHS),
  });
}

export function useRemoveGoal(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest(`/v1/goals/${id}`, z.undefined(), { method: "DELETE" }),
    // Sem buscar agora: a página da meta excluída ainda está aberta e pediria um 404.
    onSuccess: () => markApiStale(client, ...AFFECTED_PATHS),
  });
}
