import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { apiRequest } from "@/lib/api";
import type {
  AlertsScreenDtoOutput,
  PriceAlertScreenDtoOutput,
  PriceAlertsScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zAlertsScreenDtoOutput,
  zPriceAlertScreenDtoOutput,
  zPriceAlertsScreenDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiQuery, markApiStale } from "@/lib/api-query";
import { isUuid } from "@/lib/uuid";

export type AlertsScreenData = AlertsScreenDtoOutput;
export type PriceAlertRow = AlertsScreenData["priceAlerts"][number];
export type AlertHistoryItem = AlertsScreenData["history"][number] & {
  /** O que falta a pessoa fazer (só nos exemplos do protótipo). */
  pendingLabel?: string;
};
export type PriceAlertsScreenData = PriceAlertsScreenDtoOutput;
export type PriceAlertScreenData = PriceAlertScreenDtoOutput;

export const ALERTS_SCREEN_PATH = "/v1/screens/alerts";
export const PRICE_ALERTS_SCREEN_PATH = "/v1/screens/price-alerts";

/** Tetos do mês, alertas de preço ativos e os avisos já dados. */
export function useAlertsScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(ALERTS_SCREEN_PATH, zAlertsScreenDtoOutput, { enabled }));
}

/** Todos os alertas de preço ativos. */
export function usePriceAlertsScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(PRICE_ALERTS_SCREEN_PATH, zPriceAlertsScreenDtoOutput, { enabled }));
}

/** Um alerta de preço e a cotação dos últimos 30 dias. Só id de verdade vira chamada. */
export function usePriceAlertScreen(id: string, { enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery(`${PRICE_ALERTS_SCREEN_PATH}/${id}`, zPriceAlertScreenDtoOutput, {
      enabled: enabled && isUuid(id),
    }),
  );
}

export function useRemovePriceAlert(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest(`/v1/price-alerts/${id}`, z.undefined(), { method: "DELETE" }),
    // Sem buscar agora: a página do alerta excluído ainda está aberta e pediria um 404.
    onSuccess: () => markApiStale(client, "/v1/price-alerts", "/v1/dashboard"),
  });
}
