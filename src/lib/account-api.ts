import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import * as z from "zod";

import type {
  MeResponseDtoOutput,
  MyPlanDtoOutput,
  UpdateMeDto,
} from "@/lib/api-contract/types.gen";
import { zMeResponseDtoOutput, zMyPlanDtoOutput } from "@/lib/api-contract/zod.gen";

import { apiRequest } from "./api";
import { apiKey, apiQuery, invalidateApi } from "./api-query";

/*
 * Os dados da conta que mais de uma área do site lê ou grava: quem está logado e o plano em vigor
 * (a sessão depende dele para saber o que abrir).
 */

/** Quem está logado; `null` = ainda não informado. */
export type Me = MeResponseDtoOutput;
/** O plano em vigor e o uso do mês (tudo `null` sem plano). */
export type MyPlan = MyPlanDtoOutput;

const ME_PATH = "/v1/me";
const MY_PLAN_PATH = "/v1/me/plan";
/** O plano no cache das consultas (a sessão e a escolha do plano gravam a resposta nele). */
export const MY_PLAN_KEY = apiKey(MY_PLAN_PATH);
/** Nome, CPF, celular e plano só mudam por aqui, e cada mudança já atualiza o cache. */
const ACCOUNT_STALE_TIME = 30 * 60_000;

export function fetchMyPlan(): Promise<MyPlan> {
  return apiRequest(MY_PLAN_PATH, zMyPlanDtoOutput);
}

export function useMyPlan({ enabled }: { enabled: boolean }): UseQueryResult<MyPlan> {
  return useQuery(
    apiQuery(MY_PLAN_PATH, zMyPlanDtoOutput, { enabled, staleTime: ACCOUNT_STALE_TIME }),
  );
}

export function useMe({ enabled }: { enabled: boolean }): UseQueryResult<Me> {
  return useQuery(
    apiQuery(ME_PATH, zMeResponseDtoOutput, { enabled, staleTime: ACCOUNT_STALE_TIME }),
  );
}

/** Grava o nome e o celular (E.164); só o que vier muda. */
export function updateMe(changes: UpdateMeDto): Promise<Me> {
  return apiRequest(ME_PATH, zMeResponseDtoOutput, { method: "PATCH", body: changes });
}

/** Grava o CPF da conta (só dígitos); ele não muda depois de informado. */
export function saveCpf(cpf: string): Promise<Me> {
  return apiRequest(`${ME_PATH}/cpf`, zMeResponseDtoOutput, { method: "PUT", body: { cpf } });
}

/** Apaga a conta e todos os dados. A sessão precisa ser encerrada depois. */
export function deleteAccount(): Promise<undefined> {
  return apiRequest(ME_PATH, z.undefined(), { method: "DELETE", body: { confirm: true } });
}

export function useUpdateMe(): UseMutationResult<Me, Error, UpdateMeDto> {
  return useMutation({ mutationFn: updateMe, onSuccess: useKeepMe() });
}

export function useSaveCpf(): UseMutationResult<Me, Error, string> {
  return useMutation({ mutationFn: saveCpf, onSuccess: useKeepMe() });
}

/**
 * Guarda a conta que a API devolveu; a mudança só termina quando as telas abertas que mostram o nome
 * ou o celular já têm a resposta nova.
 */
function useKeepMe(): (me: Me) => Promise<void> {
  const client = useQueryClient();
  return (me) => {
    client.setQueryData(apiKey(ME_PATH), me);
    return invalidateApi(client, "/v1/screens/");
  };
}
