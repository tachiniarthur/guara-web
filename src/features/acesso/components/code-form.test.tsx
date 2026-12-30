import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render as renderUi, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";

import { useAuthFlow } from "@/stores/auth-flow";

import type * as OriginalAuth from "../auth";
import { AuthFlowError } from "../auth-errors";
import { CodeForm } from "./code-form";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const refresh = vi.fn();
vi.mock("@/lib/session", () => ({
  useSession: () => ({ live: true, status: "signedOut", refresh, signOut: vi.fn() }),
}));

const verifySignUpCode = vi.fn();
const verifyRecoveryCode = vi.fn();
const resendSignUpCode = vi.fn();
vi.mock("../auth", async (importOriginal) => ({
  ...(await importOriginal<typeof OriginalAuth>()),
  verifySignUpCode: (...args: unknown[]) => verifySignUpCode(...args),
  verifyRecoveryCode: (...args: unknown[]) => verifyRecoveryCode(...args),
  resendSignUpCode: (...args: unknown[]) => resendSignUpCode(...args),
}));

const saveCpf = vi.fn();
const updateMe = vi.fn();
vi.mock("@/lib/account-api", () => ({
  saveCpf: (...args: unknown[]) => saveCpf(...args),
  updateMe: (...args: unknown[]) => updateMe(...args),
}));

const render = (ui: ReactElement) =>
  renderUi(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);

beforeEach(() => {
  vi.clearAllMocks();
  verifySignUpCode.mockResolvedValue(undefined);
  verifyRecoveryCode.mockResolvedValue(undefined);
  resendSignUpCode.mockResolvedValue(undefined);
  saveCpf.mockResolvedValue({});
  updateMe.mockResolvedValue({});
  useAuthFlow.getState().clear();
});

function typeCode(code: string, button: string) {
  [...code].forEach((digit, index) => {
    fireEvent.change(screen.getByLabelText(`Dígito ${index + 1} de 6`), {
      target: { value: digit },
    });
  });
  fireEvent.click(screen.getByRole("button", { name: button }));
}

describe("Código", () => {
  it("criar conta: confirma o e-mail e grava nome, celular e CPF na conta", async () => {
    useAuthFlow.getState().start({
      email: "arthur@exemplo.com",
      name: "Arthur",
      cpf: "52998224725",
      phone: "11987654321",
    });
    // O porteiro fica parado enquanto os dados vão para a conta (senão o onboarding pediria o CPF).
    const pendingWhileSaving: boolean[] = [];
    saveCpf.mockImplementation(() => {
      pendingWhileSaving.push(useAuthFlow.getState().signUpPending);
      return Promise.resolve({});
    });
    render(<CodeForm purpose="sign_up" />);
    typeCode("482917", "Criar conta");
    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(verifySignUpCode).toHaveBeenCalledWith("arthur@exemplo.com", "482917");
    expect(updateMe).toHaveBeenCalledWith({ displayName: "Arthur", phone: "+5511987654321" });
    expect(saveCpf).toHaveBeenCalledWith("52998224725");
    expect(pendingWhileSaving).toEqual([true]);
    expect(useAuthFlow.getState()).toMatchObject({
      email: null,
      cpf: null,
      phone: null,
      signUpPending: false,
    });
  });

  it("criar conta: código errado não abre a conta nem grava os dados", async () => {
    verifySignUpCode.mockRejectedValue(new AuthFlowError("invalid_code"));
    useAuthFlow
      .getState()
      .start({ email: "arthur@exemplo.com", name: "Arthur", cpf: "52998224725" });
    render(<CodeForm purpose="sign_up" />);
    typeCode("482917", "Criar conta");
    expect(await screen.findByText(/Código incorreto/)).toBeInTheDocument();
    expect(refresh).not.toHaveBeenCalled();
    expect(saveCpf).not.toHaveBeenCalled();
    expect(useAuthFlow.getState().signUpPending).toBe(false);
  });

  it("recuperar senha: trava o porteiro antes de confirmar e segue para a senha nova", async () => {
    useAuthFlow.getState().start({ email: "arthur@exemplo.com" });
    let pendingDuringVerify = false;
    verifyRecoveryCode.mockImplementation(() => {
      pendingDuringVerify = useAuthFlow.getState().passwordPending;
      return Promise.resolve();
    });
    render(<CodeForm purpose="recover_password" />);
    typeCode("482917", "Continuar");
    await waitFor(() => expect(push).toHaveBeenCalledWith("/entrar/nova-senha"));
    expect(pendingDuringVerify).toBe(true);
    expect(useAuthFlow.getState().passwordPending).toBe(true);
    expect(refresh).not.toHaveBeenCalled();
  });

  it("recuperar senha: código errado destrava o porteiro", async () => {
    verifyRecoveryCode.mockRejectedValue(new AuthFlowError("invalid_code"));
    useAuthFlow.getState().start({ email: "arthur@exemplo.com" });
    render(<CodeForm purpose="recover_password" />);
    typeCode("482917", "Continuar");
    expect(await screen.findByText(/Código incorreto/)).toBeInTheDocument();
    expect(useAuthFlow.getState().passwordPending).toBe(false);
    expect(push).not.toHaveBeenCalled();
  });
});
