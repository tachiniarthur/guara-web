import { describe, expect, it } from "vitest";

import { prototypeTimeline } from "./prototype";
import { toExportPeriod, toExportRequest } from "./report-export";

describe("exportação do relatório", () => {
  const range = { from: "2026-09-19", to: "2026-11-17" };

  it("PDF é o mês atual; CSV é o período aberto", () => {
    expect(toExportRequest("pdf", range)).toEqual({
      type: "monthly_spending",
      format: "pdf",
      month: "2026-11",
    });
    expect(toExportRequest("csv", range)).toEqual({
      type: "transactions",
      format: "csv",
      ...range,
    });
  });

  it("só pede o arquivo depois que o período carrega, e respeita o plano", () => {
    expect(toExportPeriod("3m", undefined)).toEqual({
      label: "3 meses",
      range: null,
      canExport: true,
    });
    expect(toExportPeriod("month", { ...prototypeTimeline, canExport: false })).toEqual({
      label: "Este mês · 1 a 23 de setembro",
      range: { from: "2026-09-01", to: "2026-09-23" },
      canExport: false,
    });
  });
});
