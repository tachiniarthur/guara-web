import { describe, expect, it } from "vitest";

import { placeLabels, type LabelAnchor } from "./globe-labels";
import { createProjector, getRotationTo } from "./globe-projection";

const label = (id: string, changes: Partial<LabelAnchor> = {}): LabelAnchor => ({
  id,
  x: 100,
  y: 100,
  isVisible: true,
  opacity: 1,
  isSelected: false,
  prefers: "above",
  ...changes,
});
const measure = () => ({ width: 60, height: 20 });

describe("placeLabels", () => {
  it("usa o lado preferido e, ocupado, o oposto", () => {
    const placed = placeLabels([label("a"), label("b")], measure);
    expect(placed.get("a")).toMatchObject({ left: 70, top: 68 });
    expect(placed.get("b")).toMatchObject({ left: 70, top: 112 });
  });

  it("sem espaço nos dois lados, o rótulo some; o selecionado fica", () => {
    const labels = [label("a"), label("b"), label("c", { isSelected: true })];
    const placed = placeLabels(labels, measure);
    expect([...placed.keys()]).toEqual(["c", "a"]);
  });

  it("não posiciona quem está atrás do globo", () => {
    expect(placeLabels([label("a", { isVisible: false })], measure).size).toBe(0);
  });
});

describe("projeção", () => {
  it("girar até um lugar deixa ele na frente, no meio do globo", () => {
    const place = { lat: 0, lng: -46.63 };
    const project = createProjector(getRotationTo(place, { lambda: 300, phi: 0 }), 200);
    const { x, y, z } = project(place.lat, place.lng);
    expect(x).toBeCloseTo(100);
    expect(y).toBeCloseTo(100);
    expect(z).toBeCloseTo(1);
  });

  it("vai pelo caminho mais curto", () => {
    expect(getRotationTo({ lat: 0, lng: 170 }, { lambda: 180, phi: 0 }).lambda).toBeCloseTo(190);
  });
});
