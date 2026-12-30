import { describe, expect, it } from "vitest";

import { axisLabel, moneyTicks, scaleTop } from "./chart-scale";

describe("escala dos gráficos de gastos", () => {
  it("o topo acompanha o maior valor e nunca fica abaixo do mínimo", () => {
    expect(scaleTop([120_000, 640_100], 300_000, 300_000)).toBe(900_000);
    expect(scaleTop([], 300_000, 300_000)).toBe(300_000);
  });

  it("marcas em milhares a partir de mil reais", () => {
    expect(moneyTicks(600_000).map((tick) => tick.label)).toEqual(["0", "2 mil", "4 mil", "6 mil"]);
    expect(axisLabel(15_000)).toBe("150");
  });
});
