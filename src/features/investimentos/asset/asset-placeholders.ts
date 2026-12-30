import { EMPTY_VALUE, NO_AMOUNT } from "@/lib/format";

import type { AssetDetails, AssetMarket, AssetPosition } from "./asset-screen";

/* Carregando: a forma dos cards com "—" (eles guardam o lugar). */

const NO_PERCENT = { value: null, formatted: EMPTY_VALUE };
const NO_CHANGE = { ...NO_PERCENT, direction: null };

export const PLACEHOLDER_POSITION: AssetPosition = {
  id: "",
  name: EMPTY_VALUE,
  description: "",
  assetClassLabel: EMPTY_VALUE,
  instrumentType: "other",
  instrumentLabel: EMPTY_VALUE,
  risk: "medium",
  riskLabel: "Médio",
  origin: "manual",
  originLabel: EMPTY_VALUE,
  quantity: EMPTY_VALUE,
  averagePrice: EMPTY_VALUE,
  averagePriceBrl: null,
  price: null,
  value: NO_AMOUNT,
  originalValue: null,
  share: NO_PERCENT,
  returnRate: NO_CHANGE,
  hasMarketPage: false,
  isManual: true,
  hasTicker: true,
  exchangeLabel: null,
  cost: NO_AMOUNT,
  gain: { formatted: EMPTY_VALUE, direction: null },
  valuedLabel: EMPTY_VALUE,
  isValueStale: false,
  form: {
    name: "",
    quantity: "0",
    averagePriceCents: 0,
    manualValueCents: null,
    currency: "BRL",
  },
};

export const PLACEHOLDER_MARKET: AssetMarket = {
  sector: null,
  price: NO_AMOUNT,
  dayChange: NO_CHANGE,
  quotedLabel: null,
  week52: { lowest: NO_AMOUNT, highest: NO_AMOUNT, positionPct: 50 },
  performance: ["1 mês", "3 meses", "6 meses", "12 meses"].map((period) => ({
    period,
    returnRate: EMPTY_VALUE,
    cdi: EMPTY_VALUE,
    volatility: EMPTY_VALUE,
    sharpe: EMPTY_VALUE,
  })),
  balanceSheet: null,
  dividends: {
    countLabel: "0 pagamentos",
    perShare: EMPTY_VALUE,
    yieldLabel: EMPTY_VALUE,
    items: [],
  },
  dividendsNote: "Nenhum provento nos últimos 12 meses.",
  corporateEvents: [],
  coverageNote: null,
};

const withoutValues = (labels: string[]) => labels.map((label) => ({ label, value: EMPTY_VALUE }));

export const PLACEHOLDER_DETAILS: AssetDetails = {
  name: "Ativo",
  description: "",
  sections: [
    {
      title: "Identificação",
      items: withoutValues(["Nome", "Ticker", "Tipo", "Classe", "Origem"]),
    },
    { title: "Negociação", items: withoutValues(["Bolsa", "Cotação", "Faixa de 52 semanas"]) },
    { title: "Custos", items: withoutValues(["Quantidade", "Preço médio", "Custo total"]) },
    { title: "Risco", items: withoutValues(["Risco na carteira", "Volatilidade em 12 meses"]) },
  ],
  sourceNote: "",
};
