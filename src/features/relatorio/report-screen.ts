import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api";
import type {
  ReportScreenDtoOutput,
  ReportTimelineDaysDtoOutput,
  ReportTimelineDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zReportScreenDtoOutput,
  zReportTimelineDaysDtoOutput,
  zReportTimelineDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { API_STALE_TIME, apiKey, apiQuery, withCursor, type ApiPath } from "@/lib/api-query";
import { mergeDays } from "@/lib/merge-days";

export type ReportScreenData = ReportScreenDtoOutput;
export type ReportPeriod = ReportScreenData["period"];
export type ReportPeriodId = ReportPeriod["id"];
export type ReportBalance = ReportScreenData["balance"];
export type ReportFlow = ReportScreenData["flow"];
export type ReportMovement = ReportScreenData["movements"]["items"][number];
export type ReportComparison = ReportScreenData["comparison"];
export type ReportTrend = ReportComparison["categories"][number]["trend"];

export type ReportTimeline = ReportTimelineDtoOutput;
export type ReportTimelineDay = ReportTimelineDaysDtoOutput["days"][number];
export type ReportTimelineKind = "all" | "income" | "expense" | "unusual";

export const DEFAULT_REPORT_PERIOD: ReportPeriodId = "month";

export const REPORT_PERIOD_OPTIONS: { value: ReportPeriodId; label: string }[] = [
  { value: "7d", label: "7 dias" },
  { value: "month", label: "Este mês" },
  { value: "3m", label: "3 meses" },
  { value: "12m", label: "12 meses" },
];

const REPORT_SCREEN_PATH = "/v1/screens/report";

export const reportPath = (period: ReportPeriodId): ApiPath =>
  `${REPORT_SCREEN_PATH}?period=${period}`;

/** O relatório do período: totais, saldo, entradas e saídas, maiores movimentos e comparação. */
export function useReportScreen(period: ReportPeriodId, { enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(reportPath(period), zReportScreenDtoOutput, { enabled }));
}

/** O resumo do período acima da linha do tempo. */
export function useReportTimeline(period: ReportPeriodId, { enabled }: { enabled: boolean }) {
  const path: ApiPath = `${REPORT_SCREEN_PATH}/timeline?period=${period}`;
  return useQuery(apiQuery(path, zReportTimelineDtoOutput, { enabled }));
}

/** Os lançamentos do período por dia, uma página por vez, com o tipo filtrado na API. */
export function useReportTimelineDays(
  { period, kind }: { period: ReportPeriodId; kind: ReportTimelineKind },
  { enabled }: { enabled: boolean },
) {
  const path: ApiPath = `${REPORT_SCREEN_PATH}/timeline/days?period=${period}&kind=${kind}`;
  return useInfiniteQuery({
    queryKey: apiKey(path),
    queryFn: ({ pageParam, signal }) =>
      apiRequest(withCursor(path, pageParam), zReportTimelineDaysDtoOutput, { signal }),
    initialPageParam: "",
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    select: ({ pages }) => mergeDays(pages.flatMap((page) => page.days)),
    enabled,
    staleTime: API_STALE_TIME,
  });
}
