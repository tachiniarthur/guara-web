import { describe, expect, it } from "vitest";

import type { CatalogLookup } from "@/hooks/use-market-assets";

import {
  EMPTY_FIXED_INCOME_FIELDS,
  createListedFields,
  previewFixedIncome,
  previewListed,
  readFixedIncome,
  readListed,
  type ListedFields,
} from "./investment-input";

const found: CatalogLookup = {
  status: "found",
  asset: { symbol: "PETR4", name: "Petrobras PN", assetType: "stock" },
};
const listed = (changes: Partial<ListedFields>): ListedFields => ({
  ...createListedFields(),
  purchasedOn: "2026-10-01",
  ...changes,
});
const complete = listed({ ticker: "petr4", quantity: "10", averagePrice: "30,50" });

describe("readListed", () => {
  it("B3: usa o tipo do catálogo e o preço em centavos", () => {
    expect(readListed(complete, found)).toEqual({
      input: {
        instrumentType: "stock",
        symbol: "PETR4",
        quantity: "10",
        averagePriceCents: 3_050,
      },
    });
  });

  it("EUA: manda a bolsa, o preço em dólar e o dia da compra, sem olhar o catálogo", () => {
    const fields = listed({
      market: "us",
      mic: "ARCX",
      usKind: "etf",
      ticker: "VOO",
      quantity: "1,5",
      averagePrice: "400",
    });
    expect(readListed(fields, { status: "idle" })).toEqual({
      input: {
        instrumentType: "etf",
        symbol: "VOO",
        micCode: "ARCX",
        quantity: "1.5",
        originalAveragePrice: "400.00",
        purchasedOn: "2026-10-01",
      },
    });
  });

  it("diz por que não dá para salvar", () => {
    const errorOf = (fields: ListedFields, lookup: CatalogLookup) => {
      const result = readListed(fields, lookup);
      return "error" in result ? result.error : null;
    };
    expect(errorOf(listed({}), { status: "idle" })).toBe("Informe o ticker do ativo.");
    expect(errorOf(complete, { status: "missing" })).toBe("Não encontramos esse ativo na B3.");
    expect(errorOf(complete, { status: "failed", retry: () => undefined })).toMatch(
      /^Não deu para conferir/,
    );
    expect(errorOf({ ...complete, quantity: "0" }, found)).toBe("Informe a quantidade.");
    expect(errorOf({ ...complete, averagePrice: "" }, found)).toBe(
      "Informe o preço médio de compra.",
    );
  });
});

describe("renda fixa", () => {
  const fields = { ...EMPTY_FIXED_INCOME_FIELDS, name: " CDB Banco X ", applied: "1.000" };

  it("sem o valor de hoje, vale o aplicado", () => {
    expect(readFixedIncome(fields)).toEqual({
      input: {
        instrumentType: "cdb",
        name: "CDB Banco X",
        quantity: "1",
        averagePriceCents: 100_000,
        manualValueCents: 100_000,
      },
    });
    expect(previewFixedIncome(fields).value).toBe("R$\u00a01.000,00");
  });
});

it("prévia: custo e valor pela cotação, e a cotação em reais só nos EUA", () => {
  const quote = { priceCents: 4_000, priceBrlCents: 21_000, label: null };
  expect(previewListed(complete, quote)).toEqual({
    cost: "R$\u00a0305,00",
    value: "R$\u00a0400,00",
    quoteInReais: null,
  });
  expect(previewListed({ ...complete, market: "us" }, quote).quoteInReais).toBe("R$\u00a0210,00");
});
