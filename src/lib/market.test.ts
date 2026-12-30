import { describe, expect, it } from "vitest";

import { normalizeTicker, toAssetReference } from "./market";

describe("normalizeTicker", () => {
  it("aceita minúsculas e espaços nas pontas", () => {
    expect(normalizeTicker(" petr4 ")).toBe("PETR4");
    expect(normalizeTicker("brk.b")).toBe("BRK.B");
  });

  it("devolve null enquanto o texto não parece um ticker", () => {
    expect(normalizeTicker("")).toBeNull();
    expect(normalizeTicker("PETR 4")).toBeNull();
    expect(normalizeTicker("A".repeat(21))).toBeNull();
  });
});

describe("toAssetReference", () => {
  it("na B3 não manda bolsa e usa reais", () => {
    expect(toAssetReference({ market: "b3", mic: "XNAS", ticker: "petr4" })).toEqual({
      symbol: "PETR4",
      micCode: null,
      exchangeLabel: "B3",
      currency: "BRL",
    });
  });

  it("nos EUA usa a bolsa escolhida e dólar", () => {
    expect(toAssetReference({ market: "us", mic: "ARCX", ticker: "voo" })).toEqual({
      symbol: "VOO",
      micCode: "ARCX",
      exchangeLabel: "NYSE Arca",
      currency: "USD",
    });
  });
});
