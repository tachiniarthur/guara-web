import { describe, expect, it } from "vitest";

import { toAssetReference } from "@/lib/market";

import {
  EMPTY_PRICE_ALERT_FIELDS,
  getTargetDistance,
  readPriceAlert,
  toPriceAlertFields,
  toShortcutTarget,
} from "./price-alert-input";

const read = (changes: Partial<typeof EMPTY_PRICE_ALERT_FIELDS>) => {
  const fields = { ...EMPTY_PRICE_ALERT_FIELDS, ...changes };
  return readPriceAlert(fields, toAssetReference(fields));
};

describe("readPriceAlert", () => {
  it("monta o alerta da B3 sem bolsa e o dos EUA com ela", () => {
    expect(read({ ticker: "petr4", target: "30,50" })).toEqual({
      input: { symbol: "PETR4", direction: "buy", targetPriceCents: 3_050 },
    });
    expect(read({ market: "us", ticker: "AAPL", target: "200", direction: "sell" })).toEqual({
      input: { symbol: "AAPL", micCode: "XNAS", direction: "sell", targetPriceCents: 20_000 },
    });
  });

  it("explica o que falta", () => {
    expect(read({ target: "10" })).toEqual({ error: "Informe o ticker do ativo." });
    expect(read({ ticker: "PETR4" })).toEqual({ error: "Informe o valor-gatilho." });
  });
});

describe("toPriceAlertFields", () => {
  const saved = {
    symbol: "AAPL",
    micCode: "XNYS",
    direction: "sell" as const,
    target: { cents: 30_050, formatted: "US$ 300,50" },
    trigger: null,
  };

  it("mantém a bolsa do alerta mesmo quando ela não está entre as opções", () => {
    expect(toPriceAlertFields({ ...saved, micCode: "XNCM" }).mic).toBe("XNCM");
  });

  it("volta com o ativo, o tipo e o alvo", () => {
    expect(toPriceAlertFields(saved)).toEqual({
      market: "us",
      mic: "XNYS",
      ticker: "AAPL",
      direction: "sell",
      target: "300,50",
    });
  });

  it("ao renovar um que disparou, pede outro alvo", () => {
    const trigger = { price: saved.target, whenLabel: "Hoje, 15:12" };
    expect(toPriceAlertFields({ ...saved, trigger }).target).toBe("");
  });
});

describe("getTargetDistance", () => {
  it("diz o sinal e se o alvo está acima ou abaixo do preço", () => {
    expect(getTargetDistance("110", 10_000)).toEqual({
      signed: "+10%",
      description: "10% acima do preço atual",
    });
    expect(getTargetDistance("94,60", 10_000)).toEqual({
      signed: "−5,4%",
      description: "5,4% abaixo do preço atual",
    });
  });

  it("sem cotação ou sem alvo não calcula", () => {
    expect(getTargetDistance("", 10_000)).toBeNull();
    expect(getTargetDistance("10", null)).toBeNull();
  });
});

it("os atalhos de compra ficam abaixo do preço e os de venda, acima", () => {
  const price = { percent: 5, priceCents: 10_000, currency: "BRL" as const };
  expect(toShortcutTarget({ ...price, direction: "buy" })).toBe("R$\u00a095,00");
  expect(toShortcutTarget({ ...price, direction: "sell" })).toBe("R$\u00a0105,00");
});
