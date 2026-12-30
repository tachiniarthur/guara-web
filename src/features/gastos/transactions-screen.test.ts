import { describe, expect, it } from "vitest";

import { transactionDaysPath } from "./transactions-screen";

describe("lista de lançamentos", () => {
  it("busca e banco vão para a API; busca em branco não filtra", () => {
    expect(transactionDaysPath({ query: "  ", bank: null })).toBe("/v1/screens/transactions/days");
    expect(transactionDaysPath({ query: "pão & café", bank: "Banco Dev" })).toBe(
      "/v1/screens/transactions/days?q=p%C3%A3o+%26+caf%C3%A9&bank=Banco+Dev",
    );
  });
});
