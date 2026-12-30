import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

import { MY_PLAN_KEY, type MyPlan } from "@/lib/account-api";
import { apiRequest } from "@/lib/api";
import type { ActivatePlanDto, PlansScreenDtoOutput } from "@/lib/api-contract/types.gen";
import { zMyPlanDtoOutput, zPlansScreenDtoOutput } from "@/lib/api-contract/zod.gen";
import { apiQuery, invalidateApi } from "@/lib/api-query";

export type PlansScreenData = PlansScreenDtoOutput;
export type PlanOffer = PlansScreenData["plans"][number];
export type PlanId = PlanOffer["id"];
export type CurrentPlan = NonNullable<PlansScreenData["current"]>;
export type BillingPeriod = CurrentPlan["billingPeriod"];

/** Os planos à venda, a comparação entre eles, o uso e a cobrança do atual. */
export function usePlansScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery("/v1/screens/plans", zPlansScreenDtoOutput, { enabled }));
}

/** Assina ou troca de plano (no ambiente de teste, sem pagamento). */
export function useActivatePlan() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Required<ActivatePlanDto>) =>
      apiRequest("/v1/me/plan", zMyPlanDtoOutput, { method: "POST", body }),
    onSuccess: (plan) => keepPlan(client, plan),
  });
}

export function useChangeBillingPeriod() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (billingPeriod: BillingPeriod) =>
      apiRequest("/v1/me/plan/billing-period", zMyPlanDtoOutput, {
        method: "PUT",
        body: { billingPeriod },
      }),
    onSuccess: (plan) => keepPlan(client, plan),
  });
}

/** Os limites do plano mudam o que quase toda tela mostra: tudo busca de novo. */
function keepPlan(client: QueryClient, plan: MyPlan) {
  void invalidateApi(client);
  client.setQueryData(MY_PLAN_KEY, plan);
}
