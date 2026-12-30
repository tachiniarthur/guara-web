import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";

import { ApiError, apiRequest } from "@/lib/api";
import type * as OriginalApi from "@/lib/api";
import { useSavedSimulations } from "@/stores/saved-simulations";

import { prototypeGoal, prototypeRetirement } from "../prototype";
import { SaveSimulationButton } from "./save-simulation-button";

const session = vi.hoisted(() => ({ live: false }));
vi.mock("@/lib/session", () => ({ useSession: () => session }));
vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof OriginalApi>()),
  apiRequest: vi.fn(),
}));

const goal = prototypeGoal.save;

function renderButton(button: React.ReactNode) {
  render(<QueryClientProvider client={new QueryClient()}>{button}</QueryClientProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
}

describe("Simulador · Salvar", () => {
  beforeEach(() => {
    session.live = false;
    useSavedSimulations.setState({ items: [] });
    vi.mocked(apiRequest).mockReset();
  });

  it("no protótipo, guarda no navegador e avisa onde ela está", () => {
    renderButton(
      <SaveSimulationButton
        kind="retirement"
        save={prototypeRetirement.save}
        request={null}
        isOutdated={false}
      />,
    );
    expect(useSavedSimulations.getState().items[0]).toMatchObject({
      kind: "retirement",
      kindLabel: "Aposentadoria",
      name: "Aposentadoria em 25 anos",
    });
    expect(screen.getByRole("button", { name: "Salva" })).toBeDisabled();
    expect(screen.getByRole("link", { name: "Ver salvas" })).toHaveAttribute(
      "href",
      "/simulador/salvas",
    );
  });

  it("com login, a aposentadoria avisa que fica só no navegador", () => {
    session.live = true;
    renderButton(
      <SaveSimulationButton
        kind="retirement"
        save={prototypeRetirement.save}
        request={null}
        isOutdated={false}
      />,
    );
    expect(screen.getByText(/só neste navegador/)).toBeInTheDocument();
    expect(apiRequest).not.toHaveBeenCalled();
  });

  it("com login, o objetivo vai para a conta com o corpo que a API montou", async () => {
    session.live = true;
    vi.mocked(apiRequest).mockResolvedValue({});
    renderButton(
      <SaveSimulationButton kind="goal" save={goal} request={goal.request} isOutdated={false} />,
    );
    expect(await screen.findByRole("button", { name: "Salva" })).toBeDisabled();
    expect(vi.mocked(apiRequest).mock.calls[0]?.[2]).toEqual({
      method: "POST",
      body: goal.request,
    });
    expect(useSavedSimulations.getState().items).toEqual([]);
  });

  it("recusado pelo plano, mostra o motivo e o caminho dos planos", async () => {
    session.live = true;
    vi.mocked(apiRequest).mockRejectedValue(
      new ApiError("plan_limit_reached", "Esse recurso não está disponível no seu plano."),
    );
    renderButton(
      <SaveSimulationButton kind="goal" save={goal} request={goal.request} isOutdated={false} />,
    );
    expect(await screen.findByText(/não está disponível no seu plano/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver planos" })).toBeInTheDocument();
  });

  it("não salva números que não são os dos controles", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SaveSimulationButton kind="goal" save={goal} request={goal.request} isOutdated />
      </QueryClientProvider>,
    );
    expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();
  });
});
