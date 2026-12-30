import { signUpWithPassword } from "./auth";
import { AuthFlowError } from "./auth-errors";

const signUp = vi.fn();
vi.mock("@/lib/supabase", () => ({ getSupabase: () => ({ auth: { signUp } }) }));

const account = { email: "ana@exemplo.com", password: "Senha@2026", name: "Ana" };

describe("signUpWithPassword", () => {
  it("cria a conta com o nome e a marca de senha escolhida", async () => {
    signUp.mockResolvedValue({ data: { user: { identities: [{}] } }, error: null });
    await signUpWithPassword(account);
    expect(signUp).toHaveBeenCalledWith({
      email: "ana@exemplo.com",
      password: "Senha@2026",
      options: { data: { name: "Ana", password_set: true } },
    });
  });

  it("e-mail que já tem conta: o Supabase responde sem identidades, e isso é uma falha", async () => {
    signUp.mockResolvedValue({ data: { user: { identities: [] } }, error: null });
    await expect(signUpWithPassword(account)).rejects.toEqual(
      new AuthFlowError("already_registered"),
    );
  });
});
