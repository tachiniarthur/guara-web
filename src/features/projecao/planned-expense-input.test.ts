import { afterEach, describe, expect, it } from "vitest";

import {
  getNewExpenseFields,
  getSavedExpenseFields,
  readPlannedExpense,
} from "./planned-expense-input";
import { postponeSuggestions, readPostponedSuggestions } from "./postponed-suggestions";

const CURRENT = "2026-11";
const valid = { ...getNewExpenseFields(CURRENT), name: " Parcela do carro ", amount: "1.520,00" };

describe("readPlannedExpense", () => {
  it("pede nome, valor e mês de início", () => {
    expect(readPlannedExpense({ ...valid, name: "  " }, CURRENT)).toEqual({
      error: "Dê um nome ao gasto.",
    });
    expect(readPlannedExpense({ ...valid, amount: "0" }, CURRENT)).toEqual({
      error: "Informe o valor por mês.",
    });
    expect(readPlannedExpense({ ...valid, startMonth: "" }, CURRENT)).toEqual({
      error: "Escolha o mês de início.",
    });
  });

  it("sem fim por padrão, começando no próximo mês", () => {
    expect(readPlannedExpense(valid, CURRENT)).toEqual({
      input: {
        name: "Parcela do carro",
        amountCents: 152_000,
        startMonth: "2026-12",
        endMonth: null,
      },
    });
  });

  it("com fim, precisa ser depois do início e do mês atual", () => {
    const withEnd = { ...valid, hasEnd: true };
    expect(readPlannedExpense(withEnd, CURRENT)).toEqual({ error: "Escolha o último mês." });
    expect(readPlannedExpense({ ...withEnd, endMonth: CURRENT }, CURRENT)).toEqual({
      error: "O fim não pode ser antes do início.",
    });
    expect(
      readPlannedExpense({ ...withEnd, startMonth: "2026-08", endMonth: CURRENT }, CURRENT),
    ).toEqual({ error: "O último mês precisa ser depois do mês atual." });
    expect(readPlannedExpense({ ...withEnd, endMonth: "2031-06" }, CURRENT)).toMatchObject({
      input: { endMonth: "2031-06" },
    });
  });
});

it("getSavedExpenseFields volta com o valor e o fim salvos", () => {
  const saved = {
    name: "Aluguel",
    amount: { cents: 180_050 },
    startMonth: "2026-12",
    endMonth: null,
  };
  expect(getSavedExpenseFields(saved)).toEqual({
    name: "Aluguel",
    amount: "1800,50",
    startMonth: "2026-12",
    hasEnd: false,
    endMonth: "",
  });
});

describe("sugestões adiadas", () => {
  afterEach(() => window.sessionStorage.clear());

  it("somam as já adiadas", () => {
    postponeSuggestions(["aluguel"]);
    postponeSuggestions(["academia"]);
    expect(readPostponedSuggestions()).toEqual(["aluguel", "academia"]);
  });

  it("ignora o que não é uma lista de textos", () => {
    for (const stored of ["{", "null", '{"a":1}', "[1]"]) {
      window.sessionStorage.setItem("guara:sugestoes-vistas", stored);
      expect(readPostponedSuggestions()).toEqual([]);
    }
  });
});
