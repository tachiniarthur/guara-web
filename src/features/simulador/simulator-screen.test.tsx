import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

import { apiRequest } from "@/lib/api";
import type * as OriginalApi from "@/lib/api";

import { prototypeRetirement } from "./prototype";
import { useRetirementSimulator } from "./simulator-screen";

vi.mock("@/lib/session", () => ({ useSession: () => ({ live: true }) }));
vi.mock("@/hooks/use-debounced-value", () => ({ useDebouncedValue: (value: unknown) => value }));
vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof OriginalApi>()),
  apiRequest: vi.fn(),
}));

const named = (name: string) => ({
  ...prototypeRetirement,
  save: { ...prototypeRetirement.save, name },
});

it("quando um ajuste falha, segue no último que deu certo e avisa que está desatualizado", async () => {
  vi.mocked(apiRequest).mockImplementation((path) => {
    if (path.includes("years=30")) return Promise.reject(new Error("fora do ar"));
    return Promise.resolve(named(path.includes("years=20") ? "ajustada" : "original"));
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useRetirementSimulator(), { wrapper });
  await waitFor(() => expect(result.current.simulation?.save.name).toBe("original"));

  act(() => result.current.changePremises({ years: 20 }));
  await waitFor(() => expect(result.current.simulation?.save.name).toBe("ajustada"));
  expect(result.current.isOutdated).toBe(false);

  act(() => result.current.changePremises({ years: 30 }));
  await waitFor(() => expect(result.current.hasRecalculationFailed).toBe(true));
  expect(result.current.simulation?.save.name).toBe("ajustada");
  expect(result.current.isOutdated).toBe(true);
});
