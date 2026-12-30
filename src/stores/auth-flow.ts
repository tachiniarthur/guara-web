import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** "Criar conta" achou uma conta: o "Entrar" abre com o e-mail ou o CPF e este aviso. */
export type SignInHint = {
  identifier: string;
  notice: string;
  /** A conta é só do Google ou da Apple (sem senha): o aviso aparece na escolha do "Entrar". */
  isSocial: boolean;
};

/** O que foi informado no cadastro e só vai para a conta depois do código. */
type SignUpDetails = {
  name: string | null;
  /** Só dígitos. Fica só na memória, nunca no navegador. */
  cpf: string | null;
  /** 11 dígitos com DDD. Fica só na memória, nunca no navegador. */
  phone: string | null;
};

type AuthFlowState = SignUpDetails & {
  /** E-mail para onde o código foi mandado (`null` sem código a caminho). */
  email: string | null;
  /** O código do cadastro foi confirmado e o nome, o CPF e o celular ainda estão indo para a conta. */
  signUpPending: boolean;
  /** O código do "Esqueci minha senha" foi confirmado: falta criar a senha nova. */
  passwordPending: boolean;
  /** Só na memória (pode levar o CPF). */
  signInHint: SignInHint | null;
  /** Um código está a caminho deste e-mail; no cadastro, com os dados que vão para a conta. */
  start: (flow: { email: string } & Partial<SignUpDetails>) => void;
  setSignUpPending: (pending: boolean) => void;
  setPasswordPending: (pending: boolean) => void;
  setSignInHint: (hint: SignInHint | null) => void;
  clear: () => void;
};

const NO_DETAILS: SignUpDetails = { name: null, cpf: null, phone: null };
const NOT_STARTED = {
  ...NO_DETAILS,
  email: null,
  signUpPending: false,
  passwordPending: false,
  signInHint: null,
};

/** E-mail do login em andamento, guardado na aba para sobreviver a um recarregar na tela do código. */
export const useAuthFlow = create<AuthFlowState>()(
  persist(
    (set) => ({
      ...NOT_STARTED,
      start: (flow) => set({ ...NO_DETAILS, ...flow, passwordPending: false }),
      setSignUpPending: (signUpPending) => set({ signUpPending }),
      setPasswordPending: (passwordPending) => set({ passwordPending }),
      setSignInHint: (signInHint) => set({ signInHint }),
      clear: () => set(NOT_STARTED),
    }),
    {
      name: "guara-auth-flow",
      storage: createJSONStorage(() => sessionStorage),
      // O CPF, o celular (e o aviso do "Entrar", que pode trazer o CPF) nunca vão para o storage
      // do navegador.
      partialize: ({ email, name, passwordPending }) => ({ email, name, passwordPending }),
    },
  ),
);
