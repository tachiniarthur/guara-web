import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react";

import { apiRequest } from "@/lib/api";
import type * as OriginalApi from "@/lib/api";

import { prototypeGoal } from "../prototype";
import { GoalSimulator } from "./goal-simulator";

vi.mock("@/features/acesso/session", () => ({ useSession: () => ({ live: true }) }));
vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof OriginalApi>()),
  apiRequest: vi.fn(),
}));

const requestedPaths = () =>
  vi
    .mocked(apiRequest)
    .mock.calls.map(([path]) => path)
    .filter((path) => path.startsWith("/v1/screens/simulator"));

it("mostra o valor escolhido na hora e pede a conta à API quando a pessoa para de mexer", async () => {
  vi.useFakeTimers();
  vi.mocked(apiRequest).mockImplementation((path) =>
    Promise.resolve(
      path.includes("?")
        ? {
            ...prototypeGoal,
            result: { ...prototypeGoal.result, monthly: { cents: 94_000, formatted: "R$ 940" } },
          }
        : prototypeGoal,
    ),
  );
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GoalSimulator />
    </QueryClientProvider>,
  );
  await act(() => vi.advanceTimersByTimeAsync(10));

  fireEvent.change(screen.getByLabelText("Prazo"), { target: { value: "20" } });
  fireEvent.change(screen.getByLabelText("Prazo"), { target: { value: "24" } });
  fireEvent.change(screen.getByLabelText("Já guardado"), { target: { value: "50000" } });
  expect(screen.getByLabelText("Prazo")).toHaveAttribute("aria-valuetext", "24 meses");
  expect(screen.getByRole("status")).toHaveTextContent("Recalculando…");
  expect(requestedPaths()).toEqual(["/v1/screens/simulator/goal"]);

  await act(() => vi.advanceTimersByTimeAsync(400));
  expect(requestedPaths().slice(1)).toEqual([
    "/v1/screens/simulator/goal?months=24&savedCents=5000000",
  ]);
  expect(screen.getByText("R$ 940")).toBeInTheDocument();
  vi.useRealTimers();
});
