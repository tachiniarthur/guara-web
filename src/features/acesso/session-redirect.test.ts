import { redirectFor } from "./session-redirect";

describe("porteiro da sessão", () => {
  it("app: sem login vai para a entrada; sem plano, para o início do onboarding (CPF)", () => {
    expect(redirectFor("app", "signedOut")).toBe("/boas-vindas");
    expect(redirectFor("app", "onboarding")).toBe("/onboarding/cpf");
    expect(redirectFor("app", "signedIn")).toBeNull();
    expect(redirectFor("app", "loading")).toBeNull();
  });

  it("entrada: quem já entrou vai para o app ou para o plano", () => {
    expect(redirectFor("entry", "signedIn")).toBe("/");
    expect(redirectFor("entry", "onboarding")).toBe("/onboarding/cpf");
    expect(redirectFor("entry", "signedOut")).toBeNull();
  });

  it('entrada: depois do código do "Esqueci minha senha", fica para criar a senha nova', () => {
    expect(redirectFor("entry", "signedIn", { passwordPending: true })).toBeNull();
    expect(redirectFor("entry", "onboarding", { passwordPending: true })).toBeNull();
    expect(redirectFor("entry", "signedIn", { passwordPending: false })).toBe("/");
  });

  it("entrada: depois do código do cadastro, espera o nome, o CPF e o celular chegarem à conta", () => {
    expect(redirectFor("entry", "onboarding", { signUpPending: true })).toBeNull();
    expect(redirectFor("entry", "onboarding", { signUpPending: false })).toBe("/onboarding/cpf");
  });

  it("onboarding: só para quem tem conta (com ou sem plano)", () => {
    expect(redirectFor("onboarding", "signedOut")).toBe("/boas-vindas");
    expect(redirectFor("onboarding", "onboarding")).toBeNull();
    expect(redirectFor("onboarding", "signedIn")).toBeNull();
  });
});
