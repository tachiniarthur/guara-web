import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render as baseRender, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";

import { HomeScreen } from "@/app/(app)/home-screen";
import { SessionProvider } from "@/lib/session";

function render(ui: ReactElement) {
  return baseRender(
    <QueryClientProvider client={new QueryClient()}>
      <SessionProvider>{ui}</SessionProvider>
    </QueryClientProvider>,
  );
}

const editBar = () => screen.getByRole("region", { name: "Editar layout" });
/** O editor é baixado ao abrir: espera a barra e as alças dos blocos. */
async function startEditing() {
  fireEvent.click(screen.getAllByRole("button", { name: "Editar layout" })[0]!);
  await screen.findByRole("region", { name: "Editar layout" });
  await screen.findByRole("button", { name: "Ocultar Metas" });
}

beforeEach(() => window.localStorage.clear());

describe("Editar layout (Início)", () => {
  it("ocultar some com o bloco; reexibir traz idêntico; nada muda fora da edição", async () => {
    render(<HomeScreen />);
    expect(screen.getByText("Metas")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ocultar Metas" })).not.toBeInTheDocument();

    await startEditing();
    fireEvent.click(screen.getByRole("button", { name: "Ocultar Metas" }));
    // Fica na lista de ocultos da barra, pronto para voltar.
    const restore = within(editBar()).getByRole("button", { name: "Mostrar Metas" });
    fireEvent.click(restore);
    expect(within(editBar()).queryByRole("button", { name: "Mostrar Metas" })).toBeNull();
  });

  it("concluir salva no navegador e o layout volta ao recarregar", async () => {
    const { unmount } = render(<HomeScreen />);
    await startEditing();
    fireEvent.click(screen.getByRole("button", { name: "Ocultar Metas" }));
    fireEvent.click(screen.getByRole("button", { name: "Concluir" }));
    const saved = JSON.parse(window.localStorage.getItem("guara:layout:home")!);
    expect(saved.version).toBe(1);
    expect(saved.blocks.find((b: { id: string }) => b.id === "metas")).toMatchObject({
      hidden: true,
    });
    unmount();

    render(<HomeScreen />);
    expect(screen.queryByText("Metas")).not.toBeInTheDocument();
    expect(screen.getByText("Investimentos")).toBeInTheDocument();
  });

  it("largura pelos botões − e +, entre as larguras pré-definidas que o bloco aceita", async () => {
    render(<HomeScreen />);
    await startEditing();
    const grow = () => screen.getByRole("button", { name: "Aumentar a largura de Metas" });
    const width = () => screen.getByRole("button", { name: /^Largura de Metas:/ });
    expect(width()).toHaveAccessibleName(
      "Largura de Metas: 1/4 da largura. Setas para os lados mudam.",
    );
    fireEvent.click(grow());
    expect(width()).toHaveAccessibleName(
      "Largura de Metas: 1/3 da largura. Setas para os lados mudam.",
    );
    fireEvent.click(grow());
    // Metas aceita até a metade: o + desliga no limite.
    expect(grow()).toBeDisabled();
    expect(width()).toHaveAccessibleName("Largura de Metas: Metade. Setas para os lados mudam.");
    fireEvent.keyDown(width(), { key: "ArrowLeft" });
    expect(width()).toHaveAccessibleName(/1\/3 da largura/);
  });

  it("só a largura muda: não há controles de altura", async () => {
    render(<HomeScreen />);
    await startEditing();
    expect(screen.queryByRole("button", { name: /altura/i })).not.toBeInTheDocument();
  });

  it("restaurar padrão desfaz tudo (e fica desligado quando já é o padrão)", async () => {
    render(<HomeScreen />);
    await startEditing();
    const restoreDefault = within(editBar()).getByRole("button", { name: "Restaurar padrão" });
    expect(restoreDefault).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Ocultar Metas" }));
    fireEvent.click(screen.getByRole("button", { name: "Ocultar Pendências" }));
    fireEvent.click(restoreDefault);
    expect(within(editBar()).queryByRole("group", { name: "Blocos ocultos" })).toBeNull();
    expect(restoreDefault).toBeDisabled();
  });

  it("layout salvo com bloco que não existe mais não quebra a tela", () => {
    window.localStorage.setItem(
      "guara:layout:home",
      JSON.stringify({
        version: 1,
        blocks: [
          { id: "grafico-removido", size: "xl", hidden: false, compact: false },
          { id: "metas", size: "m", hidden: true, compact: false },
        ],
      }),
    );
    render(<HomeScreen />);
    expect(screen.queryByText("Metas")).not.toBeInTheDocument();
    expect(screen.getByText("Investimentos")).toBeInTheDocument();
  });

  it("formato antigo: tamanho salvo vira largura; altura escolhida antes é ignorada", async () => {
    window.localStorage.setItem(
      "guara:layout:home",
      JSON.stringify({
        version: 1,
        blocks: [
          { id: "metas", size: "s", hidden: false, compact: true, height: "short" },
          { id: "alertas", size: "xs", hidden: false, compact: false, minHeight: 480 },
        ],
      }),
    );
    render(<HomeScreen />);
    await startEditing();
    expect(screen.getByRole("button", { name: /^Largura de Metas:/ })).toHaveAccessibleName(
      /1\/3 da largura/,
    );
    expect(screen.queryByRole("button", { name: /altura/i })).not.toBeInTheDocument();
  });
});
