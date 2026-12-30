import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { PositionItem, PositionsOverview } from "../investments-screen";
import { PositionCards } from "./position-cards";
import { PositionsTable } from "./positions-table";

const position = (id: string, name: string): PositionItem => ({
  id,
  name,
  description: "Descrição",
  assetClassLabel: "Classe",
  instrumentType: "stock",
  instrumentLabel: "Ação",
  risk: "medium",
  riskLabel: "Médio",
  origin: "manual",
  originLabel: "Cadastro manual",
  originDetail: null,
  quantity: "10",
  averagePrice: "R$ 90,00",
  value: { cents: 100_000, formatted: "R$ 1.000,00" },
  originalValue: null,
  share: { value: 50, formatted: "50%" },
  returnRate: { value: 1, formatted: "1%", direction: "up" },
  hasMarketPage: true,
});

const group = (
  assetClass: PositionsOverview["classes"][number]["assetClass"],
  label: string,
  item: PositionItem,
) => ({
  assetClass,
  label,
  countLabel: "1 posição",
  total: { cents: 100_000, formatted: "R$ 1.000,00" },
  share: { value: 50, formatted: "50%" },
  positions: [item],
});

const positions: PositionsOverview = {
  count: 2,
  countLabel: "2 posições",
  classes: [
    group("fixed_income", "Renda fixa", position("a", "Tesouro Selic 2029")),
    group("equities", "Renda variável", position("b", "PETR4")),
  ],
  others: null,
};

describe("Posições em accordion por classe", () => {
  it("tabela: a faixa da classe esconde e mostra os ativos dela", () => {
    render(<PositionsTable positions={positions} total="R$ 2.000,00" />);
    const banner = screen.getByRole("button", { name: /Renda fixa/ });
    expect(banner).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Tesouro Selic 2029" })).toBeVisible();

    fireEvent.click(banner);
    expect(banner).toHaveAttribute("aria-expanded", "false");
    // Recolhida, a linha desliza para fora e sai do foco e do leitor de tela (inert).
    const rows = () => document.getElementById(banner.getAttribute("aria-controls")!)!;
    expect(rows()).toHaveAttribute("inert");
    // As outras classes continuam abertas.
    expect(screen.getByRole("link", { name: "PETR4" }).closest("tbody")).not.toHaveAttribute(
      "inert",
    );

    fireEvent.click(banner);
    expect(rows()).not.toHaveAttribute("inert");
    expect(screen.getByRole("link", { name: "Tesouro Selic 2029" })).toBeVisible();
  });

  it("cards: a faixa vira botão com o estado aberto/fechado", () => {
    render(<PositionCards positions={positions} total="R$ 2.000,00" columns={1} />);
    const banner = screen.getByRole("button", { name: /Renda variável/ });
    expect(banner).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(banner);
    expect(banner).toHaveAttribute("aria-expanded", "false");
  });
});
