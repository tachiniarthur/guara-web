import { expect, it } from "vitest";

import { placeEventLabels } from "./event-labels";

const place = (events: { x: number; text: string }[]) =>
  placeEventLabels(events, { left: 52, right: 884, fontSize: 12 });

it("vizinhos ficam em alturas diferentes; distantes, na mesma", () => {
  expect(
    place([
      { x: 300, text: "Buriti Sistemas" },
      { x: 340, text: "Imobiliária" },
      { x: 700, text: "Mercado" },
    ]).map((label) => label?.y),
  ).toEqual([26, 46, 26]);
});

it("sem altura livre, fica sem nome em vez de cobrir outro", () => {
  const crowded = [300, 320, 340].map((x) => ({ x, text: "2A PARCELA 13 SALARIO" }));
  expect(place(crowded).map((label) => label?.y ?? null)).toEqual([26, 46, null]);
});

it("perto das bordas, o nome cresce para dentro", () => {
  expect(place([{ x: 60, text: "A" }])[0]?.anchor).toBe("start");
  expect(place([{ x: 880, text: "A" }])[0]?.anchor).toBe("end");
});
