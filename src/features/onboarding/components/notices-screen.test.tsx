import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import type * as OriginalApi from "@/lib/api";
import { ApiError } from "@/lib/api";

import { NoticesScreen } from "./notices-screen";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn() }) }));

let live = false;
vi.mock("@/lib/session", () => ({ useSession: () => ({ live }) }));

const SETTINGS = {
  pushEnabled: true,
  emailEnabled: false,
  budgetAlertsEnabled: true,
  priceAlertsEnabled: true,
  unusualSpendingAlertsEnabled: true,
  updatedAt: "2026-12-01T12:00:00.000Z",
};
const apiRequest = vi.fn();
vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof OriginalApi>()),
  apiRequest: (...args: unknown[]) => apiRequest(...args),
}));

function renderScreen({ isBlocked = false } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <NoticesScreen isBlocked={isBlocked} />
    </QueryClientProvider>,
  );
}

const finish = () =>
  fireEvent.click(screen.getAllByRole("button", { name: "Ir para o painel" })[0]!);

describe("Onboarding · Avisos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    live = false;
    apiRequest.mockImplementation(
      (_path: string, _schema: unknown, options?: { method?: string }) =>
        Promise.resolve(options?.method ? {} : SETTINGS),
    );
  });

  it("no protótipo, mostra os canais e o botão leva ao painel sem chamar a API", async () => {
    renderScreen();
    expect(screen.getByText("Etapa 4 de 4")).toBeInTheDocument();
    expect(screen.getByText("Lobo Guará")).toBeInTheDocument();
    expect(screen.getByLabelText(/Notificação no celular/)).toBeChecked();
    finish();
    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
    expect(apiRequest).not.toHaveBeenCalled();
  });

  it("com login, grava os canais escolhidos e conclui a etapa", async () => {
    live = true;
    renderScreen();
    await waitFor(() => expect(screen.getByLabelText(/E-mail/)).not.toBeChecked());
    fireEvent.click(screen.getByLabelText(/Notificação no celular/));
    finish();
    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
    expect(apiRequest).toHaveBeenCalledWith(
      "/v1/me/notification-settings",
      expect.anything(),
      expect.objectContaining({ body: { pushEnabled: false, emailEnabled: false } }),
    );
    expect(apiRequest).toHaveBeenCalledWith(
      "/v1/onboarding/steps/notification_channels",
      expect.anything(),
      expect.objectContaining({ body: { status: "completed" } }),
    );
  });

  it("se não der para salvar, avisa e fica na tela", async () => {
    live = true;
    renderScreen();
    await waitFor(() => expect(screen.getByLabelText(/E-mail/)).not.toBeChecked());
    apiRequest.mockRejectedValue(new ApiError("unavailable", "Fora do ar."));
    finish();
    expect(await screen.findByText(/Não deu para salvar os avisos agora|Fora do ar/)).toBeVisible();
    expect(push).not.toHaveBeenCalled();
  });

  it("com as notificações bloqueadas no aparelho, o celular fica desligado", () => {
    renderScreen({ isBlocked: true });
    expect(screen.getByLabelText(/Notificação no celular/)).toBeDisabled();
  });
});
