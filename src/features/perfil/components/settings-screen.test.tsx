import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { ApiError } from "@/lib/api";
import type * as OriginalApi from "@/lib/api";
import { defaultSettings, useSettings } from "@/stores/settings";

import { SettingsScreen } from "./settings-screen";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));

let live = false;
vi.mock("@/lib/session", () => ({ useSession: () => ({ live, signOut: vi.fn() }) }));

const SAVED = {
  pushEnabled: true,
  emailEnabled: true,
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

function renderScreen() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <SettingsScreen />
    </QueryClientProvider>,
  );
}

const button = (name: string) => screen.getAllByRole("button", { name })[0]!;
const toggle = (name: string) => screen.getAllByRole("switch", { name })[0]!;

describe("Configurações", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    live = false;
    useSettings.setState(defaultSettings);
  });

  it("só guarda as mudanças ao salvar; descartar volta ao salvo", () => {
    renderScreen();
    expect(button("Salvar alterações")).toBeDisabled();

    fireEvent.click(toggle("Reduzir animações"));
    expect(useSettings.getState().reduceMotion).toBe(false);
    expect(button("Salvar alterações")).toBeEnabled();

    fireEvent.click(button("Salvar alterações"));
    expect(useSettings.getState().reduceMotion).toBe(true);
    expect(button("Salvar alterações")).toBeDisabled();

    fireEvent.click(toggle("Tetos de gasto"));
    expect(toggle("Tetos de gasto")).not.toBeChecked();
    fireEvent.click(button("Descartar"));
    expect(toggle("Tetos de gasto")).toBeChecked();
    expect(button("Salvar alterações")).toBeDisabled();
  });

  it("com login, grava na conta só o aviso que mudou", async () => {
    live = true;
    apiRequest.mockImplementation((_path: string, _schema: unknown, options?: { body?: object }) =>
      Promise.resolve({ ...SAVED, ...options?.body }),
    );
    renderScreen();
    expect(await screen.findByRole("switch", { name: "Tetos de gasto" })).toBeChecked();
    fireEvent.click(toggle("Tetos de gasto"));
    fireEvent.click(button("Salvar alterações"));
    await waitFor(() =>
      expect(apiRequest).toHaveBeenCalledWith(
        "/v1/me/notification-settings",
        expect.anything(),
        expect.objectContaining({ method: "PATCH", body: { budgetAlertsEnabled: false } }),
      ),
    );
    expect(await screen.findByText("Configurações salvas")).toBeInTheDocument();
    expect(toggle("Tetos de gasto")).not.toBeChecked();
  });

  it("se a gravação falha, avisa e mantém o rascunho", async () => {
    live = true;
    apiRequest.mockResolvedValueOnce(SAVED);
    renderScreen();
    await screen.findByRole("switch", { name: "Tetos de gasto" });
    apiRequest.mockRejectedValue(new ApiError("unavailable", "Fora do ar."));
    fireEvent.click(toggle("Tetos de gasto"));
    fireEvent.click(button("Salvar alterações"));
    expect(await screen.findByText("Fora do ar.")).toBeInTheDocument();
    expect(toggle("Tetos de gasto")).not.toBeChecked();
    expect(button("Salvar alterações")).toBeEnabled();
  });
});
