import { describe, expect, it } from "vitest";

import { dateTickIndexes, priceAxisLabel, priceRange } from "./price-scale";

describe("escala do gráfico de um alerta de preço", () => {
  it("a faixa inclui todos os valores com folga e nunca fica negativa", () => {
    expect(priceRange([1000, 2000])).toEqual({ low: 900, high: 2100 });
    expect(priceRange([10, 5000]).low).toBe(0);
  });

  it("um preço só (sem histórico) ainda tem altura", () => {
    const { low, high } = priceRange([35_000, 35_000]);
    expect(high).toBeGreaterThan(low);
    const zero = priceRange([0]);
    expect(zero.high).toBeGreaterThan(zero.low);
  });

  it("rótulos na moeda do ativo; milhares para preços altos", () => {
    expect(priceAxisLabel(3800, "BRL").replace(/\s/g, " ")).toBe("R$ 38");
    expect(priceAxisLabel(35_050, "USD").replace(/\s/g, " ")).toBe("US$ 350,50");
    expect(priceAxisLabel(61_520_000, "BRL")).toBe("615 mil");
  });

  it("datas do eixo não se repetem com poucos pontos", () => {
    expect(dateTickIndexes(30)).toEqual([0, 10, 19, 29]);
    expect(dateTickIndexes(2)).toEqual([0, 1]);
    expect(dateTickIndexes(1)).toEqual([0]);
    expect(dateTickIndexes(0)).toEqual([]);
  });
});
