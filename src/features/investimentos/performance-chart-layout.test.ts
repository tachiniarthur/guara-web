import { describe, expect, it } from "vitest";

import { axisPicks } from "@/components/charts/line-series";

import { axisFit, gridTicks, linePath } from "./performance-chart-layout";

describe("eixos do gráfico de rentabilidade", () => {
  it("até 7 rótulos, sempre com o último ponto", () => {
    expect(axisPicks(12, 7)).toEqual([1, 3, 5, 7, 9, 11]);
    expect(axisPicks(3, 7)).toEqual([0, 1, 2]);
  });

  it("quantos rótulos cabem sem encostar (entre 2 e 7)", () => {
    expect(axisFit(["nov/25", "dez/25"], 12, 600)).toBe(7);
    expect(axisFit(["nov/25", "dez/25"], 12, 40)).toBe(2);
  });

  it("grade em passo redondo, com escala negativa sem -0", () => {
    expect(gridTicks(0, 12)).toEqual([0, 5, 10]);
    expect(gridTicks(-8, 12)).toEqual([-5, 0, 5, 10]);
    expect(Object.is(gridTicks(-3, 12)[0], -0)).toBe(false);
  });

  it("rentabilidade absurda (valor digitado errado e corrigido) não vira milhares de linhas", () => {
    expect(gridTicks(0, 4_500)).toEqual([0, 2_000, 4_000]);
    for (const high of [1e4, 5e7, 1e15]) {
      const { length } = gridTicks(0, high);
      expect(length).toBeGreaterThan(1);
      expect(length).toBeLessThanOrEqual(5);
    }
  });
});

it("a linha quebra nos meses sem valor em vez de cair a zero", () => {
  const path = linePath(
    [1, null, 3, 4],
    (index) => index * 10,
    (value) => value,
  );
  expect(path).toBe("M0.0,1.0 M20.0,3.0 L30.0,4.0");
});
