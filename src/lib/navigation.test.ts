import { describe, expect, it } from "vitest";

import { shellConfig } from "./navigation";

describe("shellConfig", () => {
  it.each([
    "/gastos/futuros/novo",
    "/investimentos/duplicidade",
    "/investimentos/novo",
    "/investimentos/bens/imovel/novo",
    "/alertas/tetos/1/editar",
  ])("%s tem a ação fixa no rodapé, sem a barra inferior por cima", (pathname) => {
    expect(shellConfig(pathname)).toMatchObject({ bottomNav: false, aside: false });
  });

  it("detalhe de um ativo mostra as conversas ao lado", () => {
    expect(shellConfig("/investimentos/petr4")).toMatchObject({
      bottomNav: true,
      aside: "history",
    });
    expect(shellConfig("/investimentos/posicoes").aside).toBe(false);
  });
});
