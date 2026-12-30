import { describe, expect, it } from "vitest";

import { axisTicks, valueAxis } from "./cash-flow-chart";

describe("marcas do eixo de entradas e saídas", () => {
  it("mês: dias 1, 10 e 20, hoje e o último dia", () => {
    expect(axisTicks("month", 30, 23)).toEqual([1, 10, 20, 23, 30]);
  });

  it("ano: jan, abr, jul e out, o mês atual e dezembro, sem repetir", () => {
    expect(axisTicks("year", 12, 11)).toEqual([1, 4, 7, 10, 11, 12]);
    expect(axisTicks("year", 12, 4)).toEqual([1, 4, 7, 10, 12]);
  });
});

describe("escala do eixo de valores", () => {
  it("arredonda o maior valor para cima em milhares pares", () => {
    expect(valueAxis(720_000)).toEqual({
      maxCents: 800_000,
      ticks: [
        { cents: 0, label: "0 mil" },
        { cents: 400_000, label: "4 mil" },
        { cents: 800_000, label: "8 mil" },
      ],
    });
  });

  it("sem valor nenhum, a menor escala é de 2 mil", () => {
    expect(valueAxis(0).maxCents).toBe(200_000);
  });
});
