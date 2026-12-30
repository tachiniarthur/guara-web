/**
 * Alertas de exemplo, no formato da API: só o protótipo (site sem as variáveis da API) mostra
 * estes dados.
 */
import type { AlertHistoryItem, PriceAlertRow, PriceAlertScreenData } from "./alerts-screen";

const priceAlerts: PriceAlertRow[] = [
  {
    id: "btc",
    symbol: "Bitcoin",
    direction: "sell",
    status: "active",
    condition: "Quando subir a R$ 650.000 · agora R$ 615.200",
    progressPct: 95,
    distanceLabel: "Faltam 5,4%",
  },
  {
    id: "petr4",
    symbol: "PETR4",
    direction: "buy",
    status: "active",
    condition: "Quando cair a R$ 34,00 · agora R$ 37,82",
    progressPct: 78,
    distanceLabel: "Faltam 10,1%",
  },
  {
    id: "ivvb11",
    symbol: "IVVB11",
    direction: "buy",
    status: "active",
    condition: "Quando cair a R$ 330,00 · agora R$ 351,40",
    progressPct: 88,
    distanceLabel: "Faltam 6,1%",
  },
];

/** Avisos já enviados (cada aviso de teto chega uma vez por mês). */
const history: AlertHistoryItem[] = [
  {
    id: "h1",
    text: "Compra fora do padrão: R$ 1.249,90 em eletrônicos",
    whenLabel: "Hoje, 02:15 · celular e e-mail",
    pendingLabel: "Aguardando sua resposta",
  },
  {
    id: "h2",
    text: "Alimentação chegou a R$ 700 (2º de 3 avisos)",
    whenLabel: "21 set, 19:02 · celular",
  },
  {
    id: "h3",
    text: "Transporte chegou a R$ 300 (1º de 2 avisos)",
    whenLabel: "17 set, 08:41 · celular",
  },
  {
    id: "h4",
    text: "Alimentação chegou a R$ 500 (1º de 3 avisos)",
    whenLabel: "12 set, 13:48 · celular",
  },
];

/** A tela Alertas sem os tetos, que são exemplos de Gastos. */
export const prototypeAlerts = {
  shortCaption: "3 tetos e 3 alertas de preço",
  caption: "3 tetos de gasto e 3 alertas de preço ativos",
  priceAlerts,
  history,
};

export const prototypePriceAlerts = { countLabel: "3 alertas ativos", items: priceAlerts };

const CHART_DAYS = 30;
const money = (cents: number, formatted: string) => ({ cents, formatted });

/** Os 30 dias até 23 de setembro. */
function toPrices(closes: number[]) {
  return closes.map((close, index) => {
    const day = new Date(Date.UTC(2026, 7, 25 + index));
    const label = day.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      timeZone: "UTC",
    });
    return { label, closeCents: Math.round(close * 100) };
  });
}

/** Uma curva plausível entre dois preços. */
function trend(start: number, end: number, wiggle: number) {
  return Array.from({ length: CHART_DAYS }, (_, index) => {
    if (index === CHART_DAYS - 1) return end;
    const base = start + ((end - start) * index) / (CHART_DAYS - 1);
    return base + Math.sin(index * 1.7) * wiggle + Math.cos(index * 0.9) * wiggle * 0.6;
  });
}

type PriceAlertSample = Pick<
  PriceAlertScreenData,
  "target" | "current" | "distance" | "history"
> & {
  row: PriceAlertRow;
  createdOn: string;
};

function toPriceAlertScreen({
  row,
  createdOn,
  target,
  current,
  distance,
  history: priceHistory,
}: PriceAlertSample): PriceAlertScreenData {
  const isSale = row.direction === "sell";
  return {
    ...row,
    micCode: null,
    currency: "BRL",
    target,
    targetHint: isSale ? "avisar quando subir até" : "avisar quando cair até",
    current,
    currentHint: "às 14:30",
    distance,
    details: [
      {
        label: "Tipo",
        value: isSale ? "Venda · avisar quando subir" : "Compra · avisar quando cair",
      },
      { label: "Criado em", value: createdOn },
      { label: "Onde avisa", value: "Celular e e-mail" },
      { label: "Situação", value: "Ativo · confere a cada cotação" },
    ],
    tip: `Estou de olho: confiro o ${row.symbol} a cada cotação e aviso uma vez quando chegar a ${target.formatted}.`,
    history: priceHistory,
    trigger: null,
  };
}

const [bitcoin, petr4, ivvb11] = priceAlerts as [PriceAlertRow, PriceAlertRow, PriceAlertRow];

const activeAlerts = (
  [
    {
      row: bitcoin,
      createdOn: "15/09/2026",
      target: money(65_000_000, "R$ 650.000"),
      current: money(61_520_000, "R$ 615.200"),
      distance: money(3_480_000, "R$ 34.800"),
      history: {
        description:
          "Bitcoin nos últimos 30 dias: mínima R$ 553.600, máxima R$ 624.200, agora R$ 615.200; linha do alvo em R$ 650.000",
        prices: toPrices([
          560100, 553600, 566000, 571800, 569300, 578900, 584200, 581000, 590300, 596800, 593200,
          601500, 598700, 606000, 611900, 609100, 617400, 620300, 624200, 619000, 612600, 608800,
          614200, 618900, 613300, 610700, 616100, 612900, 617800, 615200,
        ]),
        lowest: money(55_360_000, "R$ 553.600"),
        highest: money(62_420_000, "R$ 624.200"),
      },
    },
    {
      row: petr4,
      createdOn: "10/09/2026",
      target: money(34_00, "R$ 34,00"),
      current: money(37_82, "R$ 37,82"),
      distance: money(3_82, "R$ 3,82"),
      history: {
        description:
          "PETR4 nos últimos 30 dias: mínima R$ 37,10, máxima R$ 39,60, agora R$ 37,82; linha do alvo em R$ 34,00",
        prices: toPrices(trend(38.9, 37.82, 0.45)),
        lowest: money(37_10, "R$ 37,10"),
        highest: money(39_60, "R$ 39,60"),
      },
    },
    {
      row: ivvb11,
      createdOn: "02/09/2026",
      target: money(330_00, "R$ 330,00"),
      current: money(351_40, "R$ 351,40"),
      distance: money(21_40, "R$ 21,40"),
      history: {
        description:
          "IVVB11 nos últimos 30 dias: mínima R$ 339,80, máxima R$ 355,10, agora R$ 351,40; linha do alvo em R$ 330,00",
        prices: toPrices(trend(344, 351.4, 3.2)),
        lowest: money(339_80, "R$ 339,80"),
        highest: money(355_10, "R$ 355,10"),
      },
    },
  ] satisfies PriceAlertSample[]
).map(toPriceAlertScreen);

/** O exemplo do Bitcoin depois do aviso (`/alertas/precos/btc-disparado`). */
const triggeredAlerts: PriceAlertScreenData[] = activeAlerts
  .filter(({ id }) => id === bitcoin.id)
  .map((alert) => ({
    ...alert,
    id: "btc-disparado",
    status: "triggered",
    distanceLabel: "Disparou",
    details: alert.details.map((detail) =>
      detail.label === "Situação" ? { ...detail, value: "Pausado depois do aviso" } : detail,
    ),
    tip: "O Bitcoin passou de R$ 650.000 às 15:12. Avisei no celular e no e-mail. Pausei o alerta: quer renovar com outro alvo ou encerrar?",
    history: {
      ...alert.history,
      prices: [...alert.history.prices, { label: "hoje", closeCents: 65_130_000 }],
    },
    trigger: { price: money(65_130_000, "R$ 651.300"), whenLabel: "Hoje, 15:12" },
  }));

export const prototypePriceAlertDetails = [...activeAlerts, ...triggeredAlerts];

export function findPrototypePriceAlert(id: string): PriceAlertScreenData | undefined {
  return prototypePriceAlertDetails.find((alert) => alert.id === id);
}
