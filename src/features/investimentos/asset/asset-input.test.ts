import { describe, expect, it } from "vitest";

import {
  getEditableNumbers,
  readMovement,
  readPositionFields,
  toPositionFields,
} from "./asset-input";
import { PLACEHOLDER_POSITION } from "./asset-placeholders";
import type { AssetPosition } from "./asset-screen";

const stock: AssetPosition = {
  ...PLACEHOLDER_POSITION,
  form: {
    name: "Bitcoin",
    quantity: "0.00000001",
    averagePriceCents: 3_000,
    manualValueCents: null,
    currency: "BRL",
  },
};
const cdb: AssetPosition = {
  ...stock,
  hasTicker: false,
  form: { ...stock.form, name: "CDB", quantity: "1", manualValueCents: 110_000 },
};
const american: AssetPosition = {
  ...stock,
  exchangeLabel: "Nasdaq",
  form: { ...stock.form, currency: "USD" },
};

describe("correção da posição", () => {
  it("quantidade minúscula aparece por extenso e não conta como mudança", () => {
    const fields = toPositionFields(stock);
    expect(fields.quantity).toBe("0,00000001");
    expect(readPositionFields(fields, stock)).toEqual({ changes: {} });
  });

  it("manda só o que mudou", () => {
    const fields = { ...toPositionFields(stock), name: "BTC", averagePrice: "31" };
    expect(readPositionFields(fields, stock)).toEqual({
      changes: { name: "BTC", averagePriceCents: 3_100 },
    });
  });

  it("sem ticker corrige o valor de hoje; nos EUA, só o nome", () => {
    expect(getEditableNumbers(cdb)).toBe("value");
    expect(readPositionFields({ ...toPositionFields(cdb), currentValue: "1.200" }, cdb)).toEqual({
      changes: { manualValueCents: 120_000 },
    });
    expect(getEditableNumbers(american)).toBeNull();
  });

  it("recusa campos vazios ou zerados", () => {
    const fields = toPositionFields(stock);
    expect(readPositionFields({ ...fields, name: " " }, stock)).toHaveProperty("error");
    expect(readPositionFields({ ...fields, quantity: "0" }, stock)).toHaveProperty("error");
  });
});

describe("movimentação", () => {
  const fields = {
    kind: "contribution" as const,
    amount: "100,50",
    quantity: "2",
    occurredOn: "2026-11-10",
  };
  const today = "2026-11-16";

  it("em reais manda centavos; em dólar, o decimal", () => {
    expect(readMovement(fields, stock, today)).toEqual({
      movement: {
        kind: "contribution",
        quantity: "2",
        occurredOn: "2026-11-10",
        amountCents: 10_050,
      },
    });
    expect(readMovement(fields, american, today)).toMatchObject({
      movement: { originalAmount: "100.50" },
    });
  });

  it("sem ticker não pede quantidade, e a data não pode ser futura", () => {
    expect(readMovement({ ...fields, quantity: "" }, cdb, today)).toMatchObject({
      movement: { quantity: undefined, amountCents: 10_050 },
    });
    expect(readMovement({ ...fields, occurredOn: "2026-11-17" }, stock, today)).toEqual({
      error: "A data não pode ser futura.",
    });
  });
});
