import { describe, expect, it } from "vitest";

import { mergeDays, transactionDaysPath, type TransactionDay } from "./transactions-screen";

const amount = { cents: -100, formatted: "−R$ 1,00" };
const day = (date: string, ...ids: string[]): TransactionDay => ({
  date,
  title: date,
  total: amount,
  items: ids.map((id) => ({
    id,
    description: id,
    detail: "",
    shortDetail: "",
    direction: "debit",
    isUnusual: false,
    amount,
  })),
});

describe("lista de lançamentos", () => {
  it("junta o dia que continuou na página seguinte", () => {
    const days = mergeDays([
      day("2026-11-05", "a"),
      day("2026-11-05", "b"),
      day("2026-11-04", "c"),
    ]);
    expect(days.map(({ date, items }) => [date, items.map((item) => item.id)])).toEqual([
      ["2026-11-05", ["a", "b"]],
      ["2026-11-04", ["c"]],
    ]);
  });

  it("busca e banco vão para a API; busca em branco não filtra", () => {
    expect(transactionDaysPath({ query: "  ", bank: null })).toBe("/v1/screens/transactions/days");
    expect(transactionDaysPath({ query: "pão & café", bank: "Banco Dev" })).toBe(
      "/v1/screens/transactions/days?q=p%C3%A3o+%26+caf%C3%A9&bank=Banco+Dev",
    );
  });
});
