import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api";

import { getGoalErrorText } from "./goal-errors";

describe("erro ao salvar uma meta", () => {
  it("diz quantas metas o plano permite", () => {
    const full = (limit: number) =>
      new ApiError("plan_limit_reached", "Limite", 403, { feature: "goals", limit });
    expect(getGoalErrorText(full(2))).toBe(
      "Seu plano permite até 2 metas. Exclua uma meta ou veja os planos em Meu perfil.",
    );
    expect(getGoalErrorText(full(1))).toContain("até 1 meta.");
  });

  it("sem o limite, diz que metas são de outro plano", () => {
    expect(getGoalErrorText(new ApiError("subscription_required"))).toContain("outro plano");
  });

  it("outro erro usa o texto da API", () => {
    expect(getGoalErrorText(new ApiError("conflict", "Posição em uso."))).toBe("Posição em uso.");
    expect(getGoalErrorText(new Error("x"))).toBe("Não deu para salvar. Tente de novo.");
  });
});
