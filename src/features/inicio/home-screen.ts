import { useQuery } from "@tanstack/react-query";

import type { HomeScreenDtoOutput } from "@/lib/api-contract/types.gen";
import { zHomeScreenDtoOutput } from "@/lib/api-contract/zod.gen";
import { apiQuery } from "@/lib/api-query";

/** O que o Início mostra, pronto da API: a tela só desenha. */
export type HomeScreenData = HomeScreenDtoOutput;
export type HomeSummary = HomeScreenData["summary"];
export type HomeCashFlow = NonNullable<HomeScreenData["cashFlow"]["month"]>;
export type HomePendingItem = HomeScreenData["pendingItems"][number];
export type HomeOverview = HomeScreenData["overview"];
export type HomeCategoryBudget = HomeScreenData["categoryBudgets"][number];
export type HomeTransaction = HomeScreenData["recentTransactions"][number];

export const HOME_SCREEN_PATH = "/v1/screens/home";

export function useHomeScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(HOME_SCREEN_PATH, zHomeScreenDtoOutput, { enabled }));
}
