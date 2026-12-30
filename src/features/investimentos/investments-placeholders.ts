import { EMPTY_VALUE, NO_AMOUNT } from "@/lib/format";

import type { InvestmentsScreenData, PerformanceView } from "./investments-screen";
import type { DuplicatePair, PositionsScreenData } from "./positions-screen";

/** Carregando: a forma da carteira, sem posições nem valores. */
export const PLACEHOLDER_PORTFOLIO: Pick<
  InvestmentsScreenData,
  "updatedLabel" | "portfolio" | "positions" | "exposure" | "belongings" | "priceAlerts"
> = {
  updatedLabel: "",
  portfolio: {
    invested: NO_AMOUNT,
    monthChange: { label: "", direction: null },
    netWorth: NO_AMOUNT,
    belongings: NO_AMOUNT,
    stats: [],
  },
  positions: { count: 0, countLabel: "0 posições", classes: [], others: null },
  exposure: { countries: [], abroadPct: null },
  belongings: [],
  priceAlerts: [],
};

export const PLACEHOLDER_POSITIONS: PositionsScreenData = {
  count: 0,
  countLabel: "0 posições",
  total: NO_AMOUNT,
  updatedLabel: "",
  unvaluedNote: null,
  classCountLabel: "0 classes",
  classes: [],
  byOrigin: [],
};

const PLACEHOLDER_DUPLICATE = {
  name: EMPTY_VALUE,
  details: ["Valor", "Quantidade", "Atualizado"].map((label) => ({ label, value: EMPTY_VALUE })),
};

export const PLACEHOLDER_DUPLICATE_PAIR: DuplicatePair = {
  manualId: "",
  manual: PLACEHOLDER_DUPLICATE,
  openFinance: PLACEHOLDER_DUPLICATE,
};

/** Sem curva: enquanto o primeiro período carrega ou quando ele não vem. */
export const EMPTY_PERFORMANCE: Omit<PerformanceView, "period" | "title"> = {
  total: EMPTY_VALUE,
  totalDirection: null,
  cdiLabel: `CDI no período: ${EMPTY_VALUE}`,
  points: [],
};
