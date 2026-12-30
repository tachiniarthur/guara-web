import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notFound } from "next/navigation";
import * as z from "zod";

import { useSession } from "@/lib/session";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { apiRequest, isNotFoundError } from "@/lib/api";
import type {
  BelongingPreviewDtoOutput,
  BelongingScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import { zBelongingPreviewDtoOutput, zBelongingScreenDtoOutput } from "@/lib/api-contract/zod.gen";
import { apiQuery, invalidateApi, markApiStale, type ApiPath } from "@/lib/api-query";
import { isUuid } from "@/lib/uuid";

import { INVESTMENTS_SCREEN_PATH } from "../investments-screen";
import type { BelongingInput } from "./belonging-input";

export type BelongingView = BelongingScreenDtoOutput;
export type BelongingKind = BelongingView["kind"];
export type BelongingPreview = BelongingPreviewDtoOutput;

const BELONGINGS_SCREEN_PATH: ApiPath = `${INVESTMENTS_SCREEN_PATH}/belongings`;
const BELONGINGS_PATH: ApiPath = "/v1/belongings";

/** Onde os bens aparecem também fora das rotas por tela. */
const AFFECTED_PATHS: ApiPath[] = [BELONGINGS_PATH, "/v1/investments", "/v1/dashboard"];

const savedBelongingSchema = z.object({ id: z.string() });

/** Um imóvel ou veículo. A tela mostra 404 para id inválido, bem excluído ou de outra conta. */
export function useBelonging(id: string) {
  const { live } = useSession();
  const { data, error, isLoadingError } = useQuery(
    apiQuery(`${BELONGINGS_SCREEN_PATH}/${encodeURIComponent(id)}`, zBelongingScreenDtoOutput, {
      enabled: live && isUuid(id),
    }),
  );
  if (!isUuid(id) || isNotFoundError(error)) notFound();
  return { belonging: data, hasFailed: !live || isLoadingError };
}

/** O patrimônio com o bem que está sendo cadastrado. Sem o valor, só o patrimônio de hoje. */
export function useBelongingPreview(amounts: { valueCents: number; debtCents: number }) {
  const { live } = useSession();
  const query = new URLSearchParams({
    valueCents: String(amounts.valueCents),
    debtCents: String(amounts.debtCents),
  });
  const settledQuery = useDebouncedValue(query.toString());
  return useQuery({
    ...apiQuery(`${BELONGINGS_SCREEN_PATH}/preview?${settledQuery}`, zBelongingPreviewDtoOutput, {
      enabled: live,
    }),
    placeholderData: keepPreviousData,
  });
}

export function useCreateBelonging(kind: BelongingKind) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: BelongingInput) =>
      apiRequest(BELONGINGS_PATH, savedBelongingSchema, {
        method: "POST",
        body: { kind, ...input },
      }),
    onSuccess: () => invalidateApi(client, ...AFFECTED_PATHS),
  });
}

export function useUpdateBelonging(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (changes: Partial<BelongingInput>) =>
      apiRequest(`${BELONGINGS_PATH}/${id}`, savedBelongingSchema, {
        method: "PATCH",
        body: changes,
      }),
    onSuccess: () => invalidateApi(client, ...AFFECTED_PATHS),
  });
}

export function useRemoveBelonging(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest(`${BELONGINGS_PATH}/${id}`, z.undefined(), { method: "DELETE" }),
    // Sem buscar agora: a página do item excluído ainda está aberta e pediria um 404.
    onSuccess: () => markApiStale(client, ...AFFECTED_PATHS),
  });
}
