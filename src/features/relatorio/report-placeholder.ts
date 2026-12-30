import { EMPTY_VALUE, NO_AMOUNT } from "@/lib/format";

import type { ReportScreenData } from "./report-screen";

/** O molde do Relatório (por baixo do carregando) enquanto a API não responde: sem números. */
export const EMPTY_REPORT: ReportScreenData = {
  hasMovements: false,
  period: {
    id: "month",
    from: "",
    to: "",
    rangeLabel: "Carregando…",
    scopeLabel: "todos os bancos",
  },
  canExport: true,
  totals: {
    income: NO_AMOUNT,
    spent: NO_AMOUNT,
    leftover: { label: "Sobrou", value: EMPTY_VALUE, isNegative: false, note: null },
  },
  breakdown: [],
  balance: {
    title: "Saldo",
    subtitle: EMPTY_VALUE,
    stats: {
      start: { label: "Começou", value: EMPTY_VALUE },
      today: { label: "Hoje", value: EMPTY_VALUE },
      outlook: { label: "Previsão", value: EMPTY_VALUE },
    },
    points: [
      { title: "", balance: NO_AMOUNT },
      { title: "", balance: NO_AMOUNT },
    ],
    projection: [],
    events: [],
    axis: [],
    description: "Carregando o saldo",
    projectionNote: null,
    conclusion: [],
  },
  flow: {
    title: "Entradas e saídas",
    subtitle: EMPTY_VALUE,
    shortSubtitle: EMPTY_VALUE,
    mostExpensive: { label: "Mais cara", value: EMPTY_VALUE },
    groups: [],
    description: "Carregando as entradas e saídas",
    partialNote: null,
    conclusion: [],
  },
  movements: { items: [], linkLabel: "Ver todos" },
  comparison: { title: "Comparação", categories: [], sameDay: null, conclusion: [] },
};
