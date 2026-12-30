import { apiRequest } from "@/lib/api";
import type { EmailStatusResponseDtoOutput } from "@/lib/api-contract/types.gen";
import { zEmailStatusResponseDtoOutput, zLoginResponseDtoOutput } from "@/lib/api-contract/zod.gen";
import { getSupabase } from "@/lib/supabase";

import { AuthFlowError, authErrorCode } from "./auth-errors";

/*
 * Entrar, criar a conta e trocar a senha: o Supabase guarda as contas, e a nossa API responde o que
 * ele não sabe (entrar pelo CPF, dizer se o e-mail já tem conta). Toda falha sai como
 * `AuthFlowError`.
 */

/** Se o e-mail (e o CPF, se veio) já tem conta e por quais meios se entra nela. */
export type EmailStatus = EmailStatusResponseDtoOutput;
export type SocialProvider = Exclude<EmailStatus["providers"][number], "email">;

/** Com artigo, para o meio das frases ("Não deu para entrar com o Google"). */
export const SOCIAL_PROVIDER_NAMES: Record<SocialProvider, string> = {
  google: "o Google",
  apple: "a Apple",
};

/** Quanto o cadastro espera pela conferência do e-mail antes de seguir sem ela. */
const EMAIL_STATUS_TIMEOUT = 12_000;

/**
 * Marca nos metadados do usuário que a pessoa escolheu uma senha. Contas criadas só com o código no
 * e-mail ganham do Supabase uma senha aleatória, então a API (`auth_email_has_password`) lê isto.
 */
const PASSWORD_SET = { password_set: true } as const;

async function withAuthErrors<T>(action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (error) {
    throw new AuthFlowError(authErrorCode(error));
  }
}

/** O Supabase devolve a falha em vez de lançar. */
function throwIfFailed({ error }: { error: unknown }): void {
  if (error) throw error;
}

/**
 * "Esqueci minha senha": manda o código de 6 dígitos para uma conta que já existe (e-mail
 * desconhecido falha com `account_not_found`).
 */
export function requestRecoveryCode(email: string): Promise<void> {
  return withAuthErrors(async () => {
    throwIfFailed(
      await getSupabase().auth.signInWithOtp({ email, options: { shouldCreateUser: false } }),
    );
  });
}

/** Confere os 6 dígitos do "Esqueci minha senha" e abre a sessão. */
export function verifyRecoveryCode(email: string, token: string): Promise<void> {
  return withAuthErrors(async () => {
    throwIfFailed(await getSupabase().auth.verifyOtp({ email, token, type: "email" }));
  });
}

/**
 * Para "Criar conta" avisar que a pessoa já tem conta, em vez de mandar um código. `null` se a API
 * não responder a tempo: aí o cadastro segue (não trava quem está criando conta).
 */
export async function checkEmail(email: string, cpf: string): Promise<EmailStatus | null> {
  try {
    return await apiRequest("/v1/auth/email-status", zEmailStatusResponseDtoOutput, {
      method: "POST",
      body: { email, cpf },
      signal: AbortSignal.timeout(EMAIL_STATUS_TIMEOUT),
    });
  } catch {
    return null;
  }
}

/** Entrar com Google ou Apple: o navegador vai para o provedor e volta para o início do site. */
export function signInWithProvider(provider: SocialProvider): Promise<void> {
  return withAuthErrors(async () => {
    throwIfFailed(
      await getSupabase().auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/`,
          // Google: mostra sempre a escolha de conta. Sem isso, ele entra direto com a conta já
          // logada no navegador e não deixa trocar (a tela de permissão só aparece na 1ª vez).
          ...(provider === "google" ? { queryParams: { prompt: "select_account" } } : {}),
        },
      }),
    );
  });
}

/**
 * Entra com e-mail ou CPF (com ou sem máscara) e senha. Vai pela nossa API (`/v1/auth/login`): o
 * Supabase só conhece e-mails, então ela acha o e-mail do CPF, entra e devolve a sessão, que é
 * guardada aqui. O e-mail de um CPF nunca chega ao navegador.
 */
export function signInWithPassword(identifier: string, password: string): Promise<void> {
  return withAuthErrors(async () => {
    const session = await apiRequest("/v1/auth/login", zLoginResponseDtoOutput, {
      method: "POST",
      body: { identifier: identifier.trim(), password },
    });
    throwIfFailed(
      await getSupabase().auth.setSession({
        access_token: session.accessToken,
        refresh_token: session.refreshToken,
      }),
    );
  });
}

/**
 * Cria a conta com e-mail e senha; o Supabase manda o código de 6 dígitos e a conta só abre
 * quando `verifySignUpCode` o confirma. O nome vai para os metadados do usuário.
 */
export function signUpWithPassword({
  email,
  password,
  name,
}: {
  email: string;
  password: string;
  name: string;
}): Promise<void> {
  return withAuthErrors(async () => {
    const result = await getSupabase().auth.signUp({
      email,
      password,
      options: { data: { name, ...PASSWORD_SET } },
    });
    throwIfFailed(result);
    // Para não revelar quem tem conta, o Supabase responde "certo" a um e-mail que já existe, só
    // que sem nenhuma identidade, e o código nunca chega.
    if (result.data.user?.identities?.length === 0) throw new AuthFlowError("already_registered");
  });
}

/** Confere os 6 dígitos do cadastro e abre a sessão. */
export function verifySignUpCode(email: string, token: string): Promise<void> {
  return withAuthErrors(async () => {
    throwIfFailed(await getSupabase().auth.verifyOtp({ email, token, type: "signup" }));
  });
}

/** Manda o código do cadastro de novo. */
export function resendSignUpCode(email: string): Promise<void> {
  return withAuthErrors(async () => {
    throwIfFailed(await getSupabase().auth.resend({ type: "signup", email }));
  });
}

/** Cria ou troca a senha da conta que está logada (também depois do "Esqueci minha senha"). */
export function updatePassword(password: string): Promise<void> {
  return withAuthErrors(async () => {
    throwIfFailed(await getSupabase().auth.updateUser({ password, data: PASSWORD_SET }));
  });
}
