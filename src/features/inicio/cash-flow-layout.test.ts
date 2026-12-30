import { describe, expect, it } from "vitest";

import { axisTicks, endLabels, getCashFlowLayout, valueAxis } from "./cash-flow-layout";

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

describe("rótulos do gráfico não se sobrepõem", () => {
  it("entradas e saídas: valores parecidos afastam os rótulos (com espaço para a previsão)", () => {
    expect(endLabels(50, 120, true)).toEqual({ income: 50, spent: 120 });
    const close = endLabels(60, 64, true);
    expect(close.spent - close.income).toBeGreaterThanOrEqual(17);
    // Saídas acima: a nota da previsão fica entre os dois.
    const swapped = endLabels(64, 60, true);
    expect(swapped.income - swapped.spent).toBeGreaterThanOrEqual(33);
  });
});

describe("gráfico do ano com histórico que começa no meio", () => {
  it("a linha começa no primeiro mês com dado, não em janeiro", () => {
    const layout = getCashFlowLayout(
      {
        period: "year",
        pointCount: 12,
        firstPoint: 10,
        currentPoint: 11,
        accumulatedIncomeCents: [800_000, 1_520_000],
        accumulatedSpentCents: [400_000, 700_000],
        projectedSpentCents: null,
        balanceLabel: "Sobrou R$ 8.200",
        description: "",
      },
      "wide",
      { width: 660, height: 170 },
    );
    // 52 de margem + 9 e 10 passos de (510 − 52) / 11.
    expect(layout.points.map(({ x, title }) => [Math.round(x), title])).toEqual([
      [427, "Até outubro"],
      [468, "Novembro, até hoje"],
    ]);
    expect(layout.incomePath).toMatch(/^M426\.7,/);
  });
});
