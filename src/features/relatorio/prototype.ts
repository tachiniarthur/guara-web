import { formatCurrency } from "@/lib/format";

import type { ReportScreenData, ReportTimeline, ReportTimelineDay } from "./report-screen";

/** Relatório e linha do tempo de setembro (1 a 23) do protótipo, no formato da API. */

const TODAY = 23;

const money = (reais: number) => {
  const cents = Math.round(reais * 100);
  return { cents, formatted: formatCurrency(cents) };
};
const wholeMoney = (reais: number, formatted: string) => ({ cents: reais * 100, formatted });
const text = (value: string) => ({ text: value, isEmphasized: false });
const strong = (value: string) => ({ text: value, isEmphasized: true });
const share = (value: number) => ({ value, formatted: `${value}%` });

/** Saldo no fim de cada dia, do dia 1 até hoje, em reais. */
const DAILY_BALANCES = [
  10190, 10150, 10110, 10060, 15120, 15060, 14990, 14930, 14880, 14520, 14470, 14410, 14350, 14300,
  14240, 14170, 14100, 15060, 14620, 14480, 14320, 13730, 12480,
];
/** Projeção de amanhã até o dia 30. */
const PROJECTED_BALANCES = [12400, 12330, 12250, 12170, 12080, 11990, 11900];

const period: ReportScreenData["period"] = {
  id: "month",
  from: "2026-09-01",
  to: "2026-09-23",
  rangeLabel: "1 a 23 de setembro",
  scopeLabel: "todos os bancos",
};

export const prototypeReport: ReportScreenData = {
  hasMovements: true,
  period,
  canExport: true,
  totals: {
    income: money(8200),
    spent: money(5912.47),
    leftover: {
      label: "Sobrou",
      value: "R$ 2.287,53",
      isNegative: false,
      note: "28% do que entrou",
    },
  },
  breakdown: [
    { label: "Moradia", spent: money(2100), share: share(36), isOther: false },
    { label: "Eletrônicos", spent: money(1250), share: share(21), isOther: false },
    { label: "Alimentação", spent: money(742), share: share(13), isOther: false },
    { label: "Transporte", spent: money(386), share: share(7), isOther: false },
    { label: "Outros", spent: money(1434), share: share(24), isOther: true },
  ],
  balance: {
    title: "Saldo dia a dia",
    subtitle: "Sobe com o que entra e desce com o que sai",
    stats: {
      start: { label: "Começou o mês", value: "R$ 10.192,79" },
      today: { label: "Hoje", value: "R$ 12.480,32" },
      outlook: { label: "Previsão dia 30", value: "≈ R$ 11.900" },
    },
    points: DAILY_BALANCES.map((balance, index) => ({
      title: index + 1 === TODAY ? `Hoje, dia ${TODAY}` : `Dia ${index + 1}`,
      balance: money(balance),
    })),
    projection: PROJECTED_BALANCES.map((balance, index) => ({
      title: `Dia ${TODAY + index + 1} (previsão)`,
      balance: money(balance),
    })),
    events: [
      { pointIndex: 4, label: "Salário e aluguel", kind: "income" },
      { pointIndex: 17, label: "Freela", kind: "income" },
      { pointIndex: 22, label: "Eletrônicos", kind: "expense" },
    ],
    axis: [
      ...[1, 5, 10, 15, 20, 30].map((day) => ({
        pointIndex: day - 1,
        label: String(day),
        isToday: false,
      })),
      { pointIndex: TODAY - 1, label: "hoje", isToday: true },
    ],
    description:
      "Saldo de setembro: começou em R$ 10,2 mil, subiu para cerca de R$ 15,1 mil no dia 5 com o salário, desceu aos poucos e está em R$ 12,5 mil hoje. Projeção: R$ 11,9 mil no dia 30.",
    projectionNote: "Projeção até o dia 30",
    conclusion: [
      text("O saldo deve fechar "),
      strong("R$ 1.707 acima"),
      text(" do começo do mês."),
    ],
  },
  flow: {
    title: "Entradas e saídas por semana",
    subtitle: "Quanto entrou e saiu em cada semana de setembro",
    shortSubtitle: "Em R$ mil, por semana de setembro",
    mostExpensive: { label: "Semana mais cara", value: "22 a 23 set" },
    groups: [
      { label: "1 a 7 set", shortLabel: "1–7", isPartial: false, income: 7200, spent: 2350 },
      { label: "8 a 14 set", shortLabel: "8–14", isPartial: false, income: 0, spent: 1010 },
      { label: "15 a 21 set", shortLabel: "15–21", isPartial: false, income: 1000, spent: 780 },
      { label: "22 a 23 set", shortLabel: "22–23", isPartial: true, income: 0, spent: 1772 },
    ].map((group) => ({ ...group, income: money(group.income), spent: money(group.spent) })),
    description:
      "Entradas e saídas por semana: semana 1 entrou R$ 7.200 e saiu R$ 2.350; semana 2 saiu R$ 1.010; semana 3 entrou R$ 1.000 e saiu R$ 780; dias 22 e 23 saiu R$ 1.772.",
    partialNote: "semana em andamento",
    conclusion: [
      text("A última semana já soma "),
      strong("R$ 1.772"),
      text(" em dois dias, por causa da compra de eletrônicos."),
    ],
  },
  movements: {
    items: [
      {
        id: "eletronicos",
        dateLabel: "23 set",
        description: "Loja de eletrônicos online",
        detail: "Nubank crédito · 02:14",
        direction: "debit",
        isUnusual: true,
        amount: { cents: -124_990, formatted: "−R$ 1.249,90" },
      },
      {
        id: "freela",
        dateLabel: "18 set",
        description: "Freela · site institucional",
        detail: "Pix recebido · Itaú",
        direction: "credit",
        isUnusual: false,
        amount: { cents: 100_000, formatted: "+R$ 1.000,00" },
      },
      {
        id: "mercado",
        dateLabel: "10 set",
        description: "Mercado do mês",
        detail: "Itaú débito",
        direction: "debit",
        isUnusual: false,
        amount: { cents: -31_120, formatted: "−R$ 311,20" },
      },
      {
        id: "aluguel",
        dateLabel: "05 set",
        description: "Aluguel",
        detail: "Pix enviado · Itaú",
        direction: "debit",
        isUnusual: false,
        amount: { cents: -210_000, formatted: "−R$ 2.100,00" },
      },
      {
        id: "salario",
        dateLabel: "05 set",
        description: "Salário",
        detail: "Crédito em conta · Itaú",
        direction: "credit",
        isUnusual: false,
        amount: { cents: 720_000, formatted: "+R$ 7.200,00" },
      },
    ],
    linkLabel: "Ver 118 lançamentos",
  },
  comparison: {
    title: "Comparado com agosto",
    categories: [
      { name: "Alimentação", detail: "R$ 742 contra R$ 662", changeLabel: "+12%", trend: "up" },
      { name: "Transporte", detail: "R$ 386 contra R$ 420", changeLabel: "−8%", trend: "down" },
      {
        name: "Eletrônicos",
        detail: "Não houve gasto em agosto",
        changeLabel: "novo",
        trend: "new",
      },
      { name: "Moradia", detail: "R$ 2.100 nos dois meses", changeLabel: "igual", trend: "same" },
    ],
    sameDay: {
      caption: "Até o dia 23, em cada mês",
      currentMonth: "Setembro",
      previousMonth: "Agosto",
      income: {
        changeLabel: "+14%",
        trend: "up",
        current: wholeMoney(8200, "R$ 8.200"),
        previous: wholeMoney(7200, "R$ 7.200"),
      },
      spent: {
        changeLabel: "+21%",
        trend: "up",
        current: wholeMoney(5912, "R$ 5.912"),
        previous: wholeMoney(4900, "R$ 4.900"),
      },
    },
    conclusion: [
      text("Sem a compra de eletrônicos, as saídas ficariam "),
      strong("R$ 238 abaixo"),
      text(" de agosto."),
    ],
  },
};

export const prototypeTimeline: ReportTimeline = {
  period,
  start: { label: "Começou o mês", value: "R$ 10.192,79" },
  income: { cents: 820_000, formatted: "+R$ 8.200,00" },
  spent: { cents: -591_247, formatted: "−R$ 5.912,47" },
  today: { cents: 1_248_032, formatted: "R$ 12.480,32" },
  hasDailyBalance: true,
  canExport: true,
};

type PrototypeItem = [description: string, detail: string, amount: number, flag?: "unusual"];

const day = (
  date: string,
  title: string,
  closingBalance: number,
  items: PrototypeItem[],
): ReportTimelineDay => ({
  date,
  title,
  closingBalance: money(closingBalance),
  items: items.map(([description, detail, amount, flag], index) => ({
    id: `${date}-${index}`,
    description,
    detail,
    direction: amount < 0 ? "debit" : "credit",
    isUnusual: flag === "unusual",
    amount: {
      cents: Math.round(amount * 100),
      formatted: `${amount < 0 ? "−" : "+"}${money(Math.abs(amount)).formatted}`,
    },
  })),
});

/** Dias com saldo no fim do dia e os lançamentos (alguns agrupados). */
export const prototypeTimelineDays: ReportTimelineDay[] = [
  day("2026-09-23", "23 set · ter", 12480.32, [
    ["Loja de eletrônicos online", "Nubank crédito · 02:14 · Eletrônicos", -1249.9, "unusual"],
    ["Café da esquina", "Nubank crédito · Alimentação", -9.5],
  ]),
  day("2026-09-22", "22 set · seg", 13739.72, [
    ["Presentes Casa Bela", "Nubank crédito · Compras", -220],
    ["Restaurante Sabor da Vila", "Nubank crédito · Alimentação", -163.1],
    ["Mais 3 lançamentos", "Farmácia, transporte por app e padaria", -129.9],
  ]),
  day("2026-09-21", "21 set · dom", 14252.72, [
    ["3 lançamentos", "Delivery, cinema e transporte por app", -166.1],
  ]),
  day("2026-09-20", "20 set · sáb", 14418.82, [
    ["3 lançamentos", "Bar, mercado e transporte por app", -198.4],
  ]),
  day("2026-09-19", "19 set · sex", 14617.22, [
    ["2 lançamentos", "Delivery e hamburgueria", -154.62],
  ]),
  day("2026-09-18", "18 set · qui", 14771.84, [
    ["Freela · site institucional", "Pix recebido · Itaú · Entrada", 1000],
    ["Posto de combustível", "Itaú débito · Transporte", -92.3],
  ]),
  day("2026-09-17", "15 a 17 set", 13864.14, [
    ["7 lançamentos", "iCloud+, mercado, transporte e almoço", -168.2],
  ]),
  day("2026-09-10", "10 set · qua", 14477.79, [
    ["Mercado do mês", "Itaú débito · Alimentação", -311.2],
    ["Transporte por app", "Nubank crédito · Transporte", -22.4],
  ]),
  day("2026-09-05", "05 set · sex", 15105.29, [
    ["Salário", "Crédito em conta · Itaú · Entrada", 7200],
    ["Aluguel", "Pix enviado · Itaú · Moradia", -2100],
  ]),
  day("2026-09-01", "01 set · seg", 10118.09, [
    ["Mercado do bairro", "Itaú débito · Alimentação", -46.3],
    ["Transporte por app", "Nubank crédito · Transporte", -28.4],
  ]),
];
