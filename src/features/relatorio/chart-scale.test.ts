import { describe, expect, it } from "vitest";

import { axisMoney, niceScale } from "./chart-scale";

describe("escala dos gráficos do Relatório", () => {
  it("cobre os valores com passos redondos", () => {
    expect(niceScale([10_060, 15_120])).toEqual({
      min: 10_000,
      max: 16_000,
      ticks: [10_000, 12_000, 14_000, 16_000],
    });
    expect(niceScale([0, 7_200], 2, true)).toEqual({
      min: 0,
      max: 10_000,
      ticks: [0, 5_000, 10_000],
    });
    expect(niceScale([-500, 300]).min).toBeLessThanOrEqual(-500);
    expect(niceScale([]).max).toBeGreaterThan(0);
  });

  it("rótulos curtos", () => {
    expect(axisMoney(16_000)).toBe("16 mil");
    expect(axisMoney(1_200_000)).toBe("1,2 mi");
    expect(axisMoney(-2_000)).toBe("−2 mil");
    expect(axisMoney(800)).toBe("800");
  });
});
