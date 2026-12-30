import { describe, expect, it } from "vitest";

import {
  getBelongingChanges,
  readBelongingFields,
  readPreviewAmounts,
  toBelongingFields,
} from "./belonging-input";

const saved = {
  name: "Apartamento",
  valueCents: 60_000_000,
  valueDate: "2026-08-12",
  debtCents: 21_000_000,
};
const today = "2026-11-16";

describe("campos de um bem", () => {
  it("o que foi salvo volta igual", () => {
    expect(readBelongingFields(toBelongingFields(saved), today)).toEqual({ input: saved });
  });

  it("quitado não manda dívida; financiado exige o saldo", () => {
    const fields = toBelongingFields(saved);
    expect(readBelongingFields({ ...fields, situation: "paid_off" }, today)).toEqual({
      input: { ...saved, debtCents: null },
    });
    expect(readBelongingFields({ ...fields, debt: "" }, today)).toHaveProperty("error");
  });

  it("a data não pode ser futura", () => {
    const fields = { ...toBelongingFields(saved), valueDate: "2026-11-17" };
    expect(readBelongingFields(fields, today)).toEqual({ error: "A data não pode ser futura." });
  });

  it("a prévia conta a dívida só de bem financiado", () => {
    const fields = toBelongingFields(saved);
    expect(readPreviewAmounts(fields).debtCents).toBe(21_000_000);
    expect(readPreviewAmounts({ ...fields, situation: "paid_off" }).debtCents).toBe(0);
  });
});

describe("getBelongingChanges", () => {
  it("manda só o que mudou, e um valor novo leva a data junto", () => {
    expect(getBelongingChanges(saved, saved)).toEqual({});
    expect(getBelongingChanges(saved, { ...saved, name: "Casa" })).toEqual({ name: "Casa" });
    expect(getBelongingChanges(saved, { ...saved, valueCents: 61_000_000 })).toEqual({
      valueCents: 61_000_000,
      valueDate: "2026-08-12",
    });
  });
});
