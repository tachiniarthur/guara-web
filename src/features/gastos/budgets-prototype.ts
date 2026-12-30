/**
 * Tetos de exemplo, no formato da API: só o protótipo (site sem as variáveis da API) mostra estes
 * dados. Com login, as telas de tetos leem `/v1/screens/budgets`.
 */
import { formatCurrency } from "@/lib/format";

import type { BudgetPreviewData } from "./budget-form";
import type { BudgetDetailData, BudgetsScreenData } from "./budgets-screen";

const MONTH = { name: "setembro", short: "Set 2026", long: "Setembro 2026" };
const HISTORY_MONTHS = ["2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09"];
const HISTORY_LABELS = ["abr", "mai", "jun", "jul", "ago", "set*"];

const money = (cents: number) => ({ cents, formatted: formatCurrency(cents) });
const wholeMoney = (cents: number) => ({
  cents,
  formatted: `R$ ${wholeReais(cents)}`,
});
const wholeReais = (cents: number) => Math.trunc(cents / 100).toLocaleString("pt-BR");

type BudgetSample = Pick<
  BudgetDetailData["budget"],
  "id" | "categoryName" | "status" | "statusLabel" | "situation" | "summary"
> & {
  spentCents: number;
  limitCents: number;
  usedPct: number;
  /** Avisos antes do teto; `sentLabel` só nos que já saíram. */
  warnings: { cents: number; percent: number; sentLabel?: string }[];
  projected: BudgetDetailData["highlight"]["projected"];
  historyReais: number[];
  historySubtitle: string;
  historyAverage: string;
  countLabel: string;
  transactions: BudgetDetailData["countedTransactions"]["items"];
};

function toBudgetDetail(sample: BudgetSample): BudgetDetailData {
  const { id, categoryName, warnings, spentCents, limitCents } = sample;
  const noticeCount = warnings.length + 1;
  return {
    month: MONTH,
    budget: {
      id,
      categoryId: id,
      categoryName,
      spent: wholeMoney(spentCents),
      limit: wholeMoney(limitCents),
      exactSpent: money(spentCents),
      exactLimit: money(limitCents),
      usedPct: sample.usedPct,
      status: sample.status,
      statusLabel: sample.statusLabel,
      situation: sample.situation,
      summary: sample.summary,
      marks: [
        ...warnings.map(({ cents, percent, sentLabel }) => ({
          percent,
          label: wholeReais(cents),
          amount: wholeMoney(cents),
          isReached: sentLabel !== undefined,
        })),
        {
          percent: 100,
          label: `teto ${wholeReais(limitCents)}`,
          amount: wholeMoney(limitCents),
          isReached: false,
        },
      ],
    },
    highlight: {
      usedPctLabel: `${Math.trunc(sample.usedPct)}%`,
      remaining: money(limitCents - spentCents),
      projected: sample.projected,
    },
    history: {
      subtitle: sample.historySubtitle,
      footnote: `*setembro até hoje. Média dos 3 meses anteriores: ${sample.historyAverage}.`,
      description: `${categoryName}: ${sample.historyReais
        .map((reais, index) => `${HISTORY_LABELS[index]?.replace("*", "")} R$ ${reais}`)
        .join(", ")}`,
      months: sample.historyReais.map((reais, index) => ({
        month: HISTORY_MONTHS[index] ?? "",
        label: HISTORY_LABELS[index] ?? "",
        spentCents: reais * 100,
        spentLabel: String(reais),
        isOverLimit: reais * 100 > limitCents,
      })),
    },
    notices: [
      ...warnings.map(({ cents, sentLabel }, index) => ({
        title: `R$ ${wholeReais(cents)} · ${index + 1}º de ${noticeCount} avisos`,
        detail: sentLabel ?? "Ainda não chegou",
        isSent: sentLabel !== undefined,
      })),
      { title: `R$ ${wholeReais(limitCents)} · teto`, detail: "Ainda não chegou", isSent: false },
    ],
    countedTransactions: { countLabel: sample.countLabel, items: sample.transactions },
  };
}

const debit = (id: string, description: string, detail: string, cents: number) => ({
  id,
  description,
  detail,
  amount: { cents: -cents, formatted: `−${formatCurrency(cents)}` },
});

export const prototypeBudgetDetails: BudgetDetailData[] = (
  [
    {
      id: "alimentacao",
      categoryName: "Alimentação",
      spentCents: 742_18,
      limitCents: 1000_00,
      usedPct: 74.2,
      status: "attention",
      statusLabel: "74% · atenção",
      situation: "near_limit",
      summary: "74% · No ritmo atual, fecha perto de R$ 960",
      warnings: [
        { cents: 500_00, percent: 50, sentLabel: "12/09/2026, 13:48 · celular" },
        { cents: 700_00, percent: 70, sentLabel: "21/09/2026, 19:02 · celular" },
      ],
      projected: wholeMoney(960_00),
      historyReais: [790, 860, 880, 1020, 830, 742],
      historySubtitle: "Teto de R$ 1.000 · julho passou do limite",
      historyAverage: "R$ 910",
      countLabel: "31 em setembro · Nubank e Itaú",
      transactions: [
        debit("cafe-esquina", "Café da esquina", "23 de setembro · 08:40 · Nubank crédito", 9_50),
        debit(
          "sabor-da-vila",
          "Restaurante Sabor da Vila",
          "22 de setembro · Nubank crédito",
          163_10,
        ),
        debit("padaria-central", "Padaria Central", "22 de setembro · Itaú débito", 18_40),
        debit("pizza", "Delivery de pizza", "21 de setembro · Nubank crédito", 72_90),
        debit("mercado-bairro", "Mercado do bairro", "20 de setembro · Itaú débito", 74_10),
      ],
    },
    {
      id: "transporte",
      categoryName: "Transporte",
      spentCents: 386_40,
      limitCents: 450_00,
      usedPct: 85.9,
      status: "attention",
      statusLabel: "86% · atenção",
      situation: "near_limit",
      summary: "86% · Faltam R$ 63,60 · no ritmo atual, passa do teto",
      warnings: [{ cents: 300_00, percent: 66.67, sentLabel: "15/09/2026, 08:12 · celular" }],
      projected: null,
      historyReais: [320, 410, 380, 440, 430, 386],
      historySubtitle: "Teto de R$ 450",
      historyAverage: "R$ 417",
      countLabel: "22 em setembro · Nubank e Itaú",
      transactions: [
        debit("app-22", "Transporte por app", "22 de setembro · Nubank crédito", 23_90),
        debit("app-21", "Transporte por app", "21 de setembro · Nubank crédito", 37_20),
        debit("app-20", "Transporte por app", "20 de setembro · Nubank crédito", 36_30),
        debit("posto", "Posto de combustível", "18 de setembro · Itaú débito", 92_30),
      ],
    },
    {
      id: "lazer",
      categoryName: "Lazer",
      spentCents: 120_00,
      limitCents: 400_00,
      usedPct: 30,
      status: "ok",
      statusLabel: "30%",
      situation: "on_track",
      summary: "30% · Faltam R$ 280,00",
      warnings: [
        { cents: 200_00, percent: 50 },
        { cents: 300_00, percent: 75 },
      ],
      projected: null,
      historyReais: [260, 310, 240, 380, 290, 120],
      historySubtitle: "Teto de R$ 400",
      historyAverage: "R$ 303",
      countLabel: "3 em setembro · Nubank e Itaú",
      transactions: [],
    },
  ] satisfies BudgetSample[]
).map(toBudgetDetail);

export function findPrototypeBudget(id: string): BudgetDetailData | undefined {
  return prototypeBudgetDetails.find(({ budget }) => budget.id === id);
}

export const prototypeBudgetsScreen: BudgetsScreenData = {
  month: MONTH,
  restartLabel: "1º de outubro",
  summary: {
    activeCountLabel: "3 tetos ativos",
    spent: money(1248_58),
    limit: money(1850_00),
    usedPct: 67.5,
    note: "67% do total dos tetos · recomeçam no dia 1º de outubro",
  },
  items: prototypeBudgetDetails.map(({ budget }) => budget),
  tightest: {
    categoryId: "transporte",
    categoryName: "Transporte",
    text: "Transporte já está em 86% e ainda faltam 7 dias. Se seguir assim, passa do teto. Quer ver de onde vieram as corridas?",
  },
  previousMonths: [
    {
      month: "2026-08",
      name: "Agosto",
      note: "Nenhum teto estourado",
      hasExceeded: false,
    },
    {
      month: "2026-07",
      name: "Julho",
      note: "Alimentação: R$ 1.020 de R$ 1.000",
      hasExceeded: true,
    },
  ],
};

/** A prévia do formulário de teto (um teto de R$ 1.000 em Alimentação). */
export const prototypeBudgetPreview: BudgetPreviewData = {
  averageHint: "Sua média nos últimos 3 meses: R$ 910",
  progress: {
    spent: money(742_18),
    limit: wholeMoney(1_000_00),
    usedPct: 74.2,
    usedPctLabel: "74%",
    status: "attention",
    marks: findPrototypeBudget("alimentacao")?.budget.marks ?? [],
    note: "Você recebe 3 avisos: em R$ 500, em R$ 700 e ao bater o teto de R$ 1.000. Cada um chega uma única vez por mês.",
  },
  history: {
    title: "Alimentação nos últimos 6 meses",
    note: "Com o teto de R$ 1.000, só julho teria passado do limite.",
    footnote: "*setembro até o dia 23",
    description:
      "Gastos com alimentação por mês: abril 790, maio 860, junho 880, julho 1.020, agosto 830, setembro até agora 742. Teto novo: 1.000. Média de 3 meses: 910.",
    averageCents: 910_00,
    limitCents: 1_000_00,
    months: [790, 860, 880, 1020, 830, 742].map((reais, index) => ({
      month: HISTORY_MONTHS[index] ?? "",
      label: HISTORY_LABELS[index] ?? "",
      spentCents: reais * 100,
      spentLabel: reais.toLocaleString("pt-BR"),
      isOverLimit: reais > 1000,
      isCurrent: index === HISTORY_MONTHS.length - 1,
    })),
    average: { label: "Média dos últimos 3 meses", value: "R$ 910" },
    largest: { label: "Maior mês", value: "R$ 1.020 em julho" },
    overLimit: { label: "Meses acima do teto", value: "1 de 6" },
  },
};
