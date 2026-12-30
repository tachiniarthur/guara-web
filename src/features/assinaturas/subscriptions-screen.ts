import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as z from "zod";

import { apiRequest } from "@/lib/api";
import type {
  SubscriptionCalendarScreenDtoOutput,
  SubscriptionDetailScreenDtoOutput,
  SubscriptionsScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zSubscriptionCalendarScreenDtoOutput,
  zSubscriptionDetailScreenDtoOutput,
  zSubscriptionsScreenDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiKey, apiQuery, markApiStale } from "@/lib/api-query";
import { isUuid } from "@/lib/uuid";

export type SubscriptionsScreenData = SubscriptionsScreenDtoOutput;
export type SubscriptionItem = SubscriptionsScreenData["items"][number];
export type SubscriptionCalendarMonth = SubscriptionCalendarScreenDtoOutput["months"][number];
export type SubscriptionDetailData = SubscriptionDetailScreenDtoOutput;

export const SUBSCRIPTIONS_SCREEN_PATH = "/v1/screens/subscriptions";

/** As assinaturas ativas, o resumo, as cobranças do mês e a dica. */
export function useSubscriptionsScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(SUBSCRIPTIONS_SCREEN_PATH, zSubscriptionsScreenDtoOutput, { enabled }));
}

/** As cobranças do mês atual e dos 11 seguintes. */
export function useSubscriptionCalendar({ enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery(`${SUBSCRIPTIONS_SCREEN_PATH}/calendar`, zSubscriptionCalendarScreenDtoOutput, {
      enabled,
    }),
  );
}

/** Uma assinatura e o histórico de cobranças dela. Só id de verdade vira chamada. */
export function useSubscriptionDetail(id: string, { enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery(`${SUBSCRIPTIONS_SCREEN_PATH}/${id}`, zSubscriptionDetailScreenDtoOutput, {
      enabled: enabled && isUuid(id),
    }),
  );
}

/** "Não é assinatura": a API para de contá-la e não volta a detectá-la. */
export function useIgnoreSubscription(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiRequest(`/v1/subscriptions/${id}`, z.unknown(), {
        method: "PATCH",
        body: { status: "ignored" },
      }),
    onSuccess: async () => {
      // Só a lista busca de novo já: a página da assinatura ignorada pediria um 404.
      await markApiStale(client, "/v1/subscriptions", "/v1/dashboard", "/v1/planned-expenses");
      await client.invalidateQueries({ queryKey: apiKey(SUBSCRIPTIONS_SCREEN_PATH) });
    },
  });
}
