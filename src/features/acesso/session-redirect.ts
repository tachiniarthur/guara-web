import type { SessionStatus } from "@/lib/session";

/** `entry`: boas-vindas e "Entrar", antes de ter sessão. */
export type SessionArea = "app" | "entry" | "onboarding";

/** Para onde mandar quem está na área errada; `null` se pode ficar. */
export function redirectFor(
  area: SessionArea,
  status: SessionStatus,
  {
    passwordPending = false,
    signUpPending = false,
  }: { passwordPending?: boolean; signUpPending?: boolean } = {},
): string | null {
  if (status === "loading" || status === "unavailable") return null;
  if (area === "app") {
    if (status === "signedOut") return "/boas-vindas";
    if (status === "onboarding") return "/onboarding/cpf";
    return null;
  }
  if (area === "entry") {
    // Depois do código do "Esqueci minha senha" a conta está aberta, mas a senha nova vem antes.
    // Depois do código do cadastro, espera o nome, o CPF e o celular chegarem à conta: sem isso o
    // onboarding abria antes e pedia o CPF de novo.
    if (passwordPending || signUpPending) return null;
    if (status === "signedIn") return "/";
    if (status === "onboarding") return "/onboarding/cpf";
    return null;
  }
  return status === "signedOut" ? "/boas-vindas" : null;
}
