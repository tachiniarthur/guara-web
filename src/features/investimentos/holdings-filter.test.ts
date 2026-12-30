import { describe, expect, it } from "vitest";

import {
  INITIAL_HOLDINGS_FILTER,
  toHoldingsSections,
  type HoldingsFilter,
} from "./holdings-filter";
import type { PositionClass, PositionItem } from "./investments-screen";

const position = (changes: Partial<PositionItem> & { name: string }): PositionItem => ({
  id: changes.name,
  description: "",
  assetClassLabel: "Classe",
  instrumentType: "stock",
  instrumentLabel: "Ação",
  risk: "medium",
  riskLabel: "Médio",
  origin: "manual",
  originLabel: "Cadastro manual",
  originDetail: null,
  quantity: null,
  averagePrice: null,
  value: { cents: 100, formatted: "R$ 1,00" },
  originalValue: null,
  share: { value: 50, formatted: "50%" },
  returnRate: { value: 1, formatted: "1%", direction: "up" },
  hasMarketPage: false,
  ...changes,
});

const classes: PositionClass[] = [
  {
    assetClass: "fixed_income",
    label: "Renda fixa",
    countLabel: "2 posições",
    total: { cents: 300, formatted: "R$ 3,00" },
    share: { value: 60, formatted: "60%" },
    positions: [
      position({ name: "Tesouro Selic", value: { cents: 100, formatted: "R$ 1,00" } }),
      position({
        name: "CDB",
        origin: "open_finance",
        value: { cents: 200, formatted: "R$ 2,00" },
        returnRate: { value: null, formatted: "—", direction: null },
      }),
    ],
  },
  {
    assetClass: "equities",
    label: "Renda variável",
    countLabel: "1 posição",
    total: { cents: 200, formatted: "R$ 2,00" },
    share: { value: 40, formatted: "40%" },
    positions: [position({ name: "PETR4", description: "Petrobras PN" })],
  },
];

const sections = (changes: Partial<HoldingsFilter>) =>
  toHoldingsSections(classes, { ...INITIAL_HOLDINGS_FILTER, ...changes });
const namesOf = (changes: Partial<HoldingsFilter>) =>
  sections(changes).map(({ positions }) => positions.map(({ name }) => name));

describe("toHoldingsSections", () => {
  it("agrupa por classe com os números dela", () => {
    expect(namesOf({})).toEqual([["CDB", "Tesouro Selic"], ["PETR4"]]);
    expect(sections({})[0]?.banner).toEqual({
      label: "Renda fixa",
      countLabel: "2 posições",
      total: { amount: "R$ 3,00", share: "60%" },
    });
  });

  it("numa lista só, sem faixas; sem rentabilidade vai para o fim", () => {
    expect(namesOf({ grouping: "list", sort: "return" })).toEqual([
      ["Tesouro Selic", "PETR4", "CDB"],
    ]);
    expect(sections({ grouping: "list" })[0]?.banner).toBeNull();
  });

  it("filtrada, a faixa conta só o que aparece e não mostra o total da classe", () => {
    const [group] = sections({ origin: "open_finance" });
    expect(group?.positions.map(({ name }) => name)).toEqual(["CDB"]);
    expect(group?.banner).toEqual({ label: "Renda fixa", countLabel: "1 posição" });
  });

  it("busca no nome e na descrição, sem acento", () => {
    expect(namesOf({ query: "petrobrás" })).toEqual([["PETR4"]]);
    expect(namesOf({ query: "nada" })).toEqual([]);
  });
});
