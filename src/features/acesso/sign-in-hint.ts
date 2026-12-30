"use client";

import { useEffect, useState } from "react";

import { formatCpf } from "@/lib/cpf";
import { useAuthFlow, type SignInHint } from "@/stores/auth-flow";

import { SOCIAL_PROVIDER_NAMES, type EmailStatus, type SocialProvider } from "./auth";

const isSocial = (provider: EmailStatus["providers"][number]): provider is SocialProvider =>
  provider !== "email";

/** O que o "Entrar" mostra para quem tentou criar uma conta que já existe. */
export function signInHintFor(status: EmailStatus, email: string, cpf: string): SignInHint {
  if (!status.exists) {
    return {
      identifier: formatCpf(cpf),
      isSocial: false,
      notice:
        "Esse CPF já tem uma conta no Guará. Entre com a senha ou do mesmo jeito que criou a conta.",
    };
  }
  if (status.hasPassword) {
    return {
      identifier: email,
      isSocial: false,
      notice: "Esse e-mail já tem uma conta no Guará. Entre com a senha.",
    };
  }
  const via = status.providers
    .filter(isSocial)
    .map((provider) => SOCIAL_PROVIDER_NAMES[provider])
    .join(" e ");
  if (via) {
    return {
      identifier: email,
      isSocial: true,
      notice: `Esse e-mail já tem uma conta no Guará, criada com ${via}. Continue com ${via} ou clique em "Esqueci minha senha" para criar uma senha.`,
    };
  }
  // Criada antes da senha existir (só com o código no e-mail).
  return {
    identifier: email,
    isSocial: false,
    notice:
      'Esse e-mail já tem uma conta no Guará, ainda sem senha. Clique em "Esqueci minha senha": enviamos um código para o e-mail e você cria a senha.',
  };
}

/** O aviso de quem veio do "Criar conta" com uma conta que já existe. Aparece uma vez só. */
export function useSignInHint(): SignInHint | null {
  const [hint] = useState(() => useAuthFlow.getState().signInHint);
  useEffect(() => {
    if (hint) useAuthFlow.getState().setSignInHint(null);
  }, [hint]);
  return hint;
}
