import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

import { apiRequest } from "@/lib/api";
import type * as OriginalApi from "@/lib/api";

import { useTransactionList } from "./use-transaction-list";

vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof OriginalApi>()),
  apiRequest: vi.fn(),
}));

const day = { date: "2026-12-30", label: "Hoje", items: [] };

it("quando carregar mais falha, mantém os dias já na tela e avisa no botão", async () => {
  vi.mocked(apiRequest)
    .mockResolvedValueOnce({ days: [day], nextCursor: "c2" })
    .mockRejectedValue(new Error("fora do ar"));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useTransactionList({ enabled: true }), { wrapper });
  await waitFor(() => expect(result.current.days).toHaveLength(1));

  act(() => result.current.loadMore?.onClick());
  await waitFor(() => expect(result.current.loadMore?.hasFailed).toBe(true));
  expect(result.current.days).toHaveLength(1);
  expect(result.current.hasFailed).toBe(false);
});
