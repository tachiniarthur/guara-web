import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RichText, parseBlocks } from "./rich-text";

describe("texto do Guará", () => {
  it("separa parágrafos, listas e títulos", () => {
    expect(parseBlocks("# Resumo\nOi.\nTudo certo.\n\n- um\n- dois\n1. primeiro")).toEqual([
      { kind: "h", text: "Resumo" },
      { kind: "p", lines: ["Oi.", "Tudo certo."] },
      { kind: "ul", items: ["um", "dois"] },
      { kind: "ol", items: ["primeiro"], start: 1 },
    ]);
  });

  it("continua a numeração de uma lista cortada por outro texto", () => {
    expect(parseBlocks("1. um\n- detalhe\n2. dois\n3. três")).toEqual([
      { kind: "ol", items: ["um"], start: 1 },
      { kind: "ul", items: ["detalhe"] },
      { kind: "ol", items: ["dois", "três"], start: 2 },
    ]);
  });

  it("mostra negrito e nunca interpreta HTML da resposta", () => {
    const { container } = render(
      <RichText text={"Você gastou **R$ 742,18**. <img src=x onerror=alert(1)>"} />,
    );
    expect(screen.getByText("R$ 742,18").tagName).toBe("STRONG");
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toContain("<img src=x onerror=alert(1)>");
  });
});
