import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notFound } from "next/navigation";
import * as z from "zod";

import { useSession } from "@/lib/session";
import { apiRequest, isNotFoundError } from "@/lib/api";
import type {
  PositionDetailsDtoOutput,
  PositionHistoryDtoOutput,
  PositionMarketDtoOutput,
  PositionScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zPositionDetailsDtoOutput,
  zPositionHistoryDtoOutput,
  zPositionMarketDtoOutput,
  zPositionScreenDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiQuery, invalidateApi, markApiStale, type ApiPath } from "@/lib/api-query";
import { isUuid } from "@/lib/uuid";

import { useInvestmentsScreen } from "../investments-screen";
import { PORTFOLIO_PATHS, POSITIONS_SCREEN_PATH, usePositionsScreen } from "../positions-screen";
import type { MovementInput, PositionChanges } from "./asset-input";

export type AssetPosition = PositionScreenDtoOutput;
export type AssetMarket = PositionMarketDtoOutput;
export type PriceHistory = PositionHistoryDtoOutput;
export type HistoryRange = PriceHistory["range"];
export type AssetDetails = PositionDetailsDtoOutput;
export type PercentChange = AssetPosition["returnRate"];

/** A cotação muda ao longo do dia; o histórico, uma vez por dia. */
const MARKET_STALE_TIME = 60_000;
const HISTORY_STALE_TIME = 10 * 60_000;

const assetPath = (id: string): ApiPath => `${POSITIONS_SCREEN_PATH}/${encodeURIComponent(id)}`;

/**
 * A posição e a cotação de um ativo (`id` é o da posição). A tela mostra 404 para id inválido,
 * posição excluída ou de outra conta.
 */
export function useAsset(id: string) {
  const { live } = useSession();
  const enabled = live && isUuid(id);
  const position = useQuery(apiQuery(assetPath(id), zPositionScreenDtoOutput, { enabled }));
  const listed = useListedPosition(id);
  // Vindo da lista, já se sabe se há cotação: ela é pedida junto com a posição.
  const hasMarketPage = (position.data ?? listed)?.hasMarketPage;
  const market = useQuery(
    apiQuery(`${assetPath(id)}/market`, zPositionMarketDtoOutput, {
      enabled: enabled && hasMarketPage === true,
      staleTime: MARKET_STALE_TIME,
    }),
  );
  if (!isUuid(id) || isNotFoundError(position.error)) notFound();
  return {
    position: position.data,
    hasFailed: !live || position.isLoadingError,
    /** Sem saber ainda (entrada direta pelo endereço): `undefined`. */
    hasMarketPage,
    market: market.data,
    /** Só quando não há cotação para mostrar: a falha ao atualizar mantém a que já estava. */
    marketError: market.data ? null : market.error,
  };
}

/** A posição como veio numa lista de Investimentos já aberta (sem buscar). */
function useListedPosition(id: string) {
  const overview = useInvestmentsScreen({ enabled: false }).data;
  const all = usePositionsScreen({ enabled: false }).data;
  const classes = [...(overview?.positions.classes ?? []), ...(all?.classes ?? [])];
  return classes.flatMap(({ positions }) => positions).find((position) => position.id === id);
}

/** O gráfico de fechamento de um período. */
export function usePriceHistory(
  id: string,
  range: HistoryRange,
  { enabled }: { enabled: boolean },
) {
  return useQuery(
    apiQuery(`${assetPath(id)}/history?range=${range}`, zPositionHistoryDtoOutput, {
      enabled,
      staleTime: HISTORY_STALE_TIME,
    }),
  );
}

/** A ficha completa do ativo ("Mais detalhes"). */
export function useAssetDetails(id: string) {
  const { live } = useSession();
  const { data, error, isLoadingError } = useQuery(
    apiQuery(`${assetPath(id)}/details`, zPositionDetailsDtoOutput, {
      enabled: live && isUuid(id),
    }),
  );
  if (!isUuid(id) || isNotFoundError(error)) notFound();
  return { details: data, hasFailed: !live || isLoadingError };
}

const savedPositionSchema = z.object({ id: z.string() });
const positionPath = (id: string): ApiPath => `/v1/investments/positions/${id}`;

/** Correção da posição (não gera aporte nem resgate). */
export function useUpdatePosition(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (changes: PositionChanges) =>
      apiRequest(positionPath(id), savedPositionSchema, { method: "PATCH", body: changes }),
    onSuccess: () => invalidateApi(client, ...PORTFOLIO_PATHS),
  });
}

/** Aporte ou resgate: a API recalcula quantidade e preço médio. */
export function useAddMovement(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (movement: MovementInput) =>
      apiRequest(`${positionPath(id)}/movements`, z.unknown(), {
        method: "POST",
        body: movement,
      }),
    onSuccess: () => invalidateApi(client, ...PORTFOLIO_PATHS),
  });
}

/** Remove a posição e as movimentações dela. */
export function useRemovePosition(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest(positionPath(id), z.undefined(), { method: "DELETE" }),
    // Sem buscar agora: a página do item excluído ainda está aberta e pediria um 404.
    onSuccess: () => markApiStale(client, ...PORTFOLIO_PATHS),
  });
}
