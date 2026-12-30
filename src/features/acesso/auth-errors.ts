import { isAuthApiError } from "@supabase/supabase-js";

import { ApiError } from "@/lib/api";

/** O que deu errado ao entrar, criar a conta ou trocar a senha. */
export type AuthErrorCode =
  /** E-mail, CPF ou senha errados. */
  | "invalid_credentials"
  /** Código de 6 dígitos errado ou vencido. */
  | "invalid_code"
  | "account_not_found"
  | "already_registered"
  /** O servidor recusou a senha escolhida. */
  | "weak_password"
  /** A senha nova é a que a conta já usa. */
  | "same_password"
  | "rate_limited"
  | "offline"
  | "unavailable";

export class AuthFlowError extends Error {
  constructor(readonly code: AuthErrorCode) {
    super(`Falha no acesso: ${code}`);
    this.name = "AuthFlowError";
  }
}

const SUPABASE_CODES: Record<string, AuthErrorCode> = {
  otp_disabled: "account_not_found",
  signup_disabled: "account_not_found",
  otp_expired: "invalid_code",
  user_already_exists: "already_registered",
  email_exists: "already_registered",
  weak_password: "weak_password",
  same_password: "same_password",
  over_email_send_rate_limit: "rate_limited",
};

/** Traduz a falha da nossa API ou do Supabase para o código que as telas entendem. */
export function authErrorCode(error: unknown): AuthErrorCode {
  if (error instanceof AuthFlowError) return error.code;
  // "Sem internet" só quando o navegador está mesmo offline; com ele online, quem falhou foi a
  // API, o Supabase ou o envio do e-mail.
  if (typeof navigator !== "undefined" && !navigator.onLine) return "offline";
  if (error instanceof ApiError) {
    if (error.code === "invalid_credentials" || error.code === "rate_limited") return error.code;
    return "unavailable";
  }
  if (isAuthApiError(error)) {
    const known = SUPABASE_CODES[error.code ?? ""];
    if (known) return known;
    if (error.status === 429) return "rate_limited";
  }
  return "unavailable";
}

const MESSAGES: Record<AuthErrorCode, string> = {
  invalid_credentials: "E-mail, CPF ou senha incorretos. Confira e tente de novo.",
  invalid_code: "Código incorreto ou vencido. Confira os números ou peça outro.",
  account_not_found: "Não achamos uma conta com esse e-mail.",
  already_registered: "Esse e-mail já tem uma conta no Guará.",
  weak_password: "Essa senha é fraca. Escolha outra.",
  same_password: "Escolha uma senha diferente da atual.",
  rate_limited: "Muitas tentativas seguidas. Espere um minuto e tente de novo.",
  offline: "Sem conexão. Confira sua internet e tente de novo.",
  unavailable: "Não conseguimos concluir agora. Tente de novo em instantes.",
};

export function authErrorMessage(code: AuthErrorCode): string {
  return MESSAGES[code];
}

/** A mesma falha, com o texto de quando o que não saiu foi o e-mail com o código. */
export function sendCodeErrorMessage(code: AuthErrorCode): string {
  if (code === "rate_limited") {
    return "Muitos códigos em pouco tempo. Espere um minuto e peça outro.";
  }
  if (code === "unavailable") {
    return "Não conseguimos mandar o e-mail com o código agora. Tente de novo em instantes.";
  }
  return MESSAGES[code];
}
