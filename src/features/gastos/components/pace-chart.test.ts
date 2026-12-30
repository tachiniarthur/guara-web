import { describe, expect, it } from "vitest";

import { paceLabels } from "./pace-chart";

describe("rótulos do ritmo do mês não se sobrepõem", () => {
  it("ritmo: o mês que gastou mais fica em cima, sempre uma linha de distância", () => {
    // Mês atual abaixo do anterior (y maior = valor menor): o anterior vai para cima.
    const below = paceLabels({ current: 120, previous: 110, left: false, top: 14, bottom: 190 });
    expect(below.previous).toBeLessThan(below.current);
    expect(below.current - below.previous).toBeGreaterThanOrEqual(15);
    const above = paceLabels({ current: 100, previous: 104, left: false, top: 14, bottom: 190 });
    expect(above.current).toBeLessThan(above.previous);
    expect(above.previous - above.current).toBeGreaterThanOrEqual(15);
    // Perto do topo, os dois continuam dentro da área.
    const top = paceLabels({ current: 14, previous: 15, left: false, top: 14, bottom: 190 });
    expect(top.current).toBeGreaterThanOrEqual(26);
  });
});
