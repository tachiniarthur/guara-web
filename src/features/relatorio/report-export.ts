import { useMutation, useQuery } from "@tanstack/react-query";

import {
  downloadFileExport,
  EXPORT_POLLING_INTERVAL,
  fetchFileExport,
  isExportInProgress,
  requestFileExport,
} from "@/lib/file-exports";
import { isUuid } from "@/lib/uuid";

import { REPORT_PERIOD_OPTIONS, type ReportPeriod, type ReportPeriodId } from "./report-screen";

/** Exportação do relatório pela API: o arquivo é gerado em segundo plano e depois baixado. */

export const REPORT_EXPORT_FORMATS = [
  { id: "pdf", icon: "file", label: "PDF", detail: "Os gastos deste mês, com gráficos" },
  { id: "csv", icon: "bar-chart", label: "CSV", detail: "Os lançamentos do período, em texto" },
] as const;
export type ReportExportFormat = (typeof REPORT_EXPORT_FORMATS)[number]["id"];

export const EXPORT_REQUEST_ERROR = "Não deu para pedir o arquivo. Tente de novo.";

/** O período aberto na tela: o arquivo sai dele. */
export type ExportPeriod = {
  /** "Este mês · 1 a 23 de novembro". */
  label: string;
  /** `null` enquanto o período carrega. */
  range: ExportRange | null;
  /** O plano inclui a exportação. */
  canExport: boolean;
};
type ExportRange = Pick<ReportPeriod, "from" | "to">;

/** O período da resposta da API (`undefined` = ainda carregando), como a exportação usa. */
export function toExportPeriod(
  periodId: ReportPeriodId,
  data: { period: ReportPeriod; canExport: boolean } | undefined,
): ExportPeriod {
  const option = REPORT_PERIOD_OPTIONS.find(({ value }) => value === periodId);
  const name = option?.label ?? "Este mês";
  return {
    label: data ? `${name} · ${data.period.rangeLabel}` : name,
    range: data ? { from: data.period.from, to: data.period.to } : null,
    canExport: data?.canExport ?? true,
  };
}

/** O pedido de cada formato: PDF = gastos do mês atual; CSV = lançamentos do período aberto. */
export function toExportRequest(
  format: ReportExportFormat,
  { from, to }: ExportRange,
): Record<string, string> {
  if (format === "pdf") return { type: "monthly_spending", format, month: to.slice(0, 7) };
  return { type: "transactions", format, from, to };
}

/** Pede o arquivo; o andamento vem de `useReportExport`. */
export function useRequestReportExport() {
  return useMutation({
    mutationFn: ({ format, range }: { format: ReportExportFormat; range: ExportRange }) =>
      requestFileExport(toExportRequest(format, range)),
  });
}

/** O pedido de exportação, consultado enquanto gera. Só id de verdade vira chamada. */
export function useReportExport(id: string) {
  return useQuery({
    // Fora do escopo "api": o andamento não vai para a cópia do cache no navegador.
    queryKey: ["relatorio", "exportacao", id],
    queryFn: ({ signal }) => fetchFileExport(id, signal),
    enabled: isUuid(id),
    refetchInterval: ({ state }) =>
      isExportInProgress(state.data) ? EXPORT_POLLING_INTERVAL : false,
  });
}

export function useDownloadReportExport() {
  return useMutation({ mutationFn: downloadFileExport });
}
