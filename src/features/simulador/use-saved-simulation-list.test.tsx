import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";

import { apiRequest } from "@/lib/api";
import type * as OriginalApi from "@/lib/api";
import { useSavedSimulations } from "@/stores/saved-simulations";

import { UNDO_MS, useSavedSimulationList } from "./use-saved-simulation-list";

vi.mock("@/features/acesso/session", () => ({ useSession: () => ({ live: true }) }));
vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof OriginalApi>()),
  apiRequest: vi.fn(),
}));

const saved = {
  id: "11111111-1111-4111-8111-111111111111",
  kind: "goal",
  kindLabel: "Objetivo",
  name: "Carro",
  value: "R$ 1.310/mês",
  summary: "R$ 30.000 em 18 meses",
  savedLabel: "Salva em 16/11/2026",
};
let deleteResult: () => Promise<unknown>;

async function renderList() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const hook = renderHook(() => useSavedSimulationList(), { wrapper });
  await act(() => vi.advanceTimersByTimeAsync(10));
  return hook;
}

const deleteCalls = () =>
  vi.mocked(apiRequest).mock.calls.filter(([, , options]) => options?.method === "DELETE");

describe("excluir uma simulação da conta", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useSavedSimulations.setState({ items: [] });
    deleteResult = () => Promise.resolve({});
    vi.mocked(apiRequest)
      .mockReset()
      .mockImplementation((_path, _schema, options) =>
        options?.method === "DELETE" ? deleteResult() : Promise.resolve({ data: [saved] }),
      );
  });
  afterEach(() => vi.useRealTimers());

  it("some da lista na hora e só vai para a API depois do Desfazer", async () => {
    const { result } = await renderList();
    act(() => result.current.remove(result.current.items[0]!));
    expect(result.current.items).toEqual([]);
    expect(deleteCalls()).toHaveLength(0);
    await act(() => vi.advanceTimersByTimeAsync(UNDO_MS));
    expect(deleteCalls()).toHaveLength(1);
    expect(result.current.lastRemoved).toBeNull();
  });

  it("desfazer cancela a exclusão", async () => {
    const { result } = await renderList();
    act(() => result.current.remove(result.current.items[0]!));
    act(() => result.current.undoRemove());
    await act(() => vi.advanceTimersByTimeAsync(UNDO_MS));
    expect(result.current.items).toHaveLength(1);
    expect(deleteCalls()).toHaveLength(0);
  });

  it("sair da tela exclui o que esperava o Desfazer", async () => {
    const { result, unmount } = await renderList();
    act(() => result.current.remove(result.current.items[0]!));
    unmount();
    await act(() => vi.advanceTimersByTimeAsync(10));
    expect(deleteCalls()).toHaveLength(1);
  });

  it("se a API recusar, ela volta para a lista com o aviso", async () => {
    deleteResult = () => Promise.reject(new Error("falhou"));
    const { result } = await renderList();
    act(() => result.current.remove(result.current.items[0]!));
    await act(() => vi.advanceTimersByTimeAsync(UNDO_MS + 10));
    expect(result.current.items).toHaveLength(1);
    expect(result.current.deleteError).toBe("Tente de novo em instantes.");
  });
});
