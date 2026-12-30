import { describe, expect, it } from "vitest";

import {
  EMPTY_GOAL_FIELDS,
  getGoalChanges,
  readGoalFields,
  toGoalFields,
  toPreviewQuery,
  type GoalFields,
} from "./goal-input";

const today = "2026-11-10";
const saved = {
  name: "Reserva",
  targetCents: 1_000_000,
  targetDate: "2027-06-30",
  progressSource: "manual" as const,
  currentAmountCents: 400_000,
  positionIds: [],
};
const fieldsOf = (changes: Partial<GoalFields>): GoalFields => ({
  ...toGoalFields(saved),
  ...changes,
});

describe("campos da meta", () => {
  it("lê o que foi escrito", () => {
    expect(readGoalFields(fieldsOf({ name: " Viagem ", target: "R$ 5.000" }), { today })).toEqual({
      input: {
        name: "Viagem",
        targetCents: 500_000,
        targetDate: "2027-06-30",
        progressSource: "manual",
        currentAmountCents: 400_000,
      },
    });
  });

  it("vazio, zero e 0,00 valem nada guardado", () => {
    for (const currentAmount of ["", "0", "0,00"]) {
      expect(readGoalFields(fieldsOf({ currentAmount }), { today })).toMatchObject({
        input: { currentAmountCents: 0 },
      });
    }
    expect(readGoalFields(fieldsOf({ currentAmount: "abc" }), { today })).toEqual({
      error: "Confira o valor já guardado.",
    });
  });

  it("diz o que falta", () => {
    expect(readGoalFields(EMPTY_GOAL_FIELDS, { today })).toEqual({
      error: "Dê um nome para a meta.",
    });
    expect(readGoalFields(fieldsOf({ source: "positions" }), { today })).toEqual({
      error: "Escolha ao menos uma posição.",
    });
  });

  it("data no passado só vale se já era a da meta", () => {
    const fields = fieldsOf({ targetDate: "2026-10-01" });
    expect(readGoalFields(fields, { today })).toHaveProperty("error");
    expect(readGoalFields(fields, { today, savedDate: "2026-10-01" })).toHaveProperty("input");
  });
});

describe("mudanças da meta", () => {
  const next = {
    name: saved.name,
    targetCents: saved.targetCents,
    targetDate: saved.targetDate,
    progressSource: "manual" as const,
    currentAmountCents: 400_000,
  };

  it("manda só o que mudou", () => {
    expect(getGoalChanges(saved, next)).toEqual({});
    expect(getGoalChanges(saved, { ...next, name: "Viagem", currentAmountCents: 0 })).toEqual({
      name: "Viagem",
      currentAmountCents: 0,
    });
  });

  it("a ordem das posições não conta", () => {
    const linked = { ...saved, progressSource: "positions" as const, positionIds: ["a", "b"] };
    const { currentAmountCents: _unused, ...basics } = next;
    const input = { ...basics, progressSource: "positions" as const };
    expect(getGoalChanges(linked, { ...input, positionIds: ["b", "a"] })).toEqual({});
    expect(getGoalChanges(linked, { ...input, positionIds: ["b"] })).toEqual({
      positionIds: ["b"],
    });
  });
});

describe("prévia da meta nova", () => {
  it("espera o valor e uma data que não passou", () => {
    expect(toPreviewQuery(EMPTY_GOAL_FIELDS, today)).toBeNull();
    expect(toPreviewQuery(fieldsOf({ targetDate: "2026-10-01" }), today)).toBeNull();
  });

  it("manda o valor informado ou as posições escolhidas", () => {
    expect(toPreviewQuery(fieldsOf({}), today)).toBe(
      "targetCents=1000000&targetDate=2027-06-30&currentAmountCents=400000",
    );
    const positions = fieldsOf({ source: "positions", positionIds: ["a", "b"] });
    expect(toPreviewQuery(positions, today)).toContain("positionIds=a%2Cb");
  });
});
