import { useQuery } from "@tanstack/react-query";

import type { SpendingScreenDtoOutput } from "@/lib/api-contract/types.gen";
import { zSpendingScreenDtoOutput } from "@/lib/api-contract/zod.gen";
import { apiQuery, type ApiPath } from "@/lib/api-query";
import { EMPTY_VALUE, NO_AMOUNT } from "@/lib/format";

/** O que Gastos mostra num mês, pronto da API: a tela só desenha. */
export type SpendingScreenData = SpendingScreenDtoOutput;
export type SpendingPace = SpendingScreenData["pace"];
export type MonthlySpending = SpendingScreenData["monthly"];
export type WeekdaySpending = SpendingScreenData["weekdays"];
export type CategorySpending = SpendingScreenData["categories"];
export type MonthForecastData = SpendingScreenData["forecast"];
export type FooterPart = SpendingPace["footer"][number];

export const SPENDING_SCREEN_PATH = "/v1/screens/spending";

/** `month` (`yyyy-MM`) ausente: o mês atual, no mesmo endereço que o pré-carregamento busca. */
export function useSpendingScreen({ enabled, month }: { enabled: boolean; month: string | null }) {
  const path: ApiPath = month ? `${SPENDING_SCREEN_PATH}?month=${month}` : SPENDING_SCREEN_PATH;
  return useQuery(apiQuery(path, zSpendingScreenDtoOutput, { enabled }));
}

/** Enquanto a API responde: gráficos sem pontos e listas vazias (os cards guardam o lugar). */
export const EMPTY_SPENDING_SCREEN: SpendingScreenData = {
  hasAccounts: true,
  month: { name: "", short: "", long: "" },
  isClosed: false,
  expenseCountLabel: "",
  bankCountLabel: "",
  banks: [],
  pace: {
    throughDay: 0,
    current: { label: "", accumulatedCents: [] },
    previous: null,
    description: "",
    footer: [],
  },
  monthly: {
    months: [],
    average: null,
    averageLabel: "",
    projected: null,
    projectedLabel: "",
    description: "",
    footer: [],
  },
  weekdays: { days: [], description: "", footer: [] },
  categories: { total: NO_AMOUNT, items: [], other: { sharePct: 0, spent: NO_AMOUNT } },
  recentTransactions: [],
  budgets: [],
  forecast: {
    headline: NO_AMOUNT,
    caption: "previsão para o fim do mês",
    averageComparison: null,
    elapsedPct: 0,
    elapsedLabel: EMPTY_VALUE,
    progressLabel: EMPTY_VALUE,
    rows: [],
  },
};
