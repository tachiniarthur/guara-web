import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type {
  InvestmentsScreenDtoOutput,
  PerformanceScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zInvestmentsScreenDtoOutput,
  zPerformanceScreenDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiQuery, type ApiPath } from "@/lib/api-query";

export type InvestmentsScreenData = InvestmentsScreenDtoOutput;
export type Portfolio = InvestmentsScreenData["portfolio"];
export type PositionsOverview = InvestmentsScreenData["positions"];
export type PositionClass = PositionsOverview["classes"][number];
export type PositionItem = PositionClass["positions"][number];
export type Exposure = InvestmentsScreenData["exposure"];
export type CountryExposure = Exposure["countries"][number];
export type BelongingRow = InvestmentsScreenData["belongings"][number];

export type PerformanceView = PerformanceScreenDtoOutput;
export type PerformancePeriod = PerformanceView["period"];

export const DEFAULT_PERFORMANCE_PERIOD: PerformancePeriod = "12m";

export const INVESTMENTS_SCREEN_PATH = "/v1/screens/investments";

export function performancePath(period: PerformancePeriod): ApiPath {
  return `${INVESTMENTS_SCREEN_PATH}/performance?period=${period}`;
}

/** Carteira, alocação, exposição por país, bens, alertas de preço e as maiores posições. */
export function useInvestmentsScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(INVESTMENTS_SCREEN_PATH, zInvestmentsScreenDtoOutput, { enabled }));
}

/** A curva de rentabilidade; ao trocar o período, a anterior fica até a nova chegar. */
export function usePerformance(period: PerformancePeriod, { enabled }: { enabled: boolean }) {
  return useQuery({
    ...apiQuery(performancePath(period), zPerformanceScreenDtoOutput, { enabled }),
    placeholderData: keepPreviousData,
  });
}
