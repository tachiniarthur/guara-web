import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { ApiError } from "@/lib/api";
import type * as OriginalAccount from "@/lib/account-api";

import { DeleteAccountScreen } from "./delete-account-screen";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace }) }));

const signOut = vi.fn();
vi.mock("@/lib/session", () => ({ useSession: () => ({ live: true, signOut }) }));

const deleteAccount = vi.fn();
vi.mock("@/lib/account-api", async (importOriginal) => ({
  ...(await importOriginal<typeof OriginalAccount>()),
  deleteAccount: () => deleteAccount(),
}));

const deleteButton = () => screen.getAllByRole("button", { name: "Excluir conta" })[0]!;

function renderConfirmed() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DeleteAccountScreen />
    </QueryClientProvider>,
  );
  expect(deleteButton()).toBeDisabled();
  fireEvent.change(screen.getByLabelText("Digite EXCLUIR para confirmar"), {
    target: { value: "excluir" },
  });
  expect(deleteButton()).toBeDisabled();
  fireEvent.click(screen.getByLabelText("Entendi que não dá para desfazer"));
  expect(deleteButton()).toBeEnabled();
}

describe("Excluir conta", () => {
  beforeEach(() => vi.clearAllMocks());

  it("só libera com a palavra e a ciência; apaga, sai da conta e volta para o começo", async () => {
    deleteAccount.mockResolvedValue(undefined);
    signOut.mockResolvedValue(undefined);
    renderConfirmed();
    fireEvent.click(deleteButton());
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/boas-vindas"));
    expect(deleteAccount).toHaveBeenCalledTimes(1);
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("se a API falha, avisa e não sai da conta", async () => {
    deleteAccount.mockRejectedValue(new ApiError("unavailable", "Fora do ar."));
    renderConfirmed();
    fireEvent.click(deleteButton());
    expect(await screen.findByText("Fora do ar.")).toBeInTheDocument();
    expect(signOut).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    expect(deleteButton()).toBeEnabled();
  });
});
