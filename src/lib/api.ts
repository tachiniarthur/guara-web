import * as z from "zod";

import { env } from "./env";
import { getSupabase } from "./supabase";

/** Endereço de um recurso da API. */
export type ApiPath = `/v1/${string}`;

export type ApiErrorCode =
  | "bad_request"
  | "validation_failed"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "plan_limit_reached"
  | "subscription_required"
  | "rate_limited"
  | "invalid_credentials"
  | "cpf_already_registered"
  | "cpf_mismatch"
  | "cpf_required"
  | "internal"
  | "unavailable"
  | "network";

/** Códigos da API (`{ error: { code } }`) para os do site. */
const SERVER_CODES: Record<string, ApiErrorCode> = {
  BAD_REQUEST: "bad_request",
  UNAUTHORIZED: "unauthorized",
  FORBIDDEN: "forbidden",
  NOT_FOUND: "not_found",
  VALIDATION_ERROR: "validation_failed",
  PLAN_LIMIT_REACHED: "plan_limit_reached",
  SUBSCRIPTION_REQUIRED: "subscription_required",
  CONFLICT: "conflict",
  INTERNAL_ERROR: "internal",
  UPSTREAM_UNAVAILABLE: "unavailable",
  AI_USAGE_LIMIT_REACHED: "rate_limited",
  RATE_LIMITED: "rate_limited",
  INVALID_CREDENTIALS: "invalid_credentials",
  CPF_ALREADY_REGISTERED: "cpf_already_registered",
  CPF_MISMATCH: "cpf_mismatch",
  CPF_REQUIRED: "cpf_required",
};

function codeFromStatus(status: number): ApiErrorCode {
  if (status === 401) return "unauthorized";
  if (status === 402) return "subscription_required";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 422) return "validation_failed";
  if (status === 429) return "rate_limited";
  if (status === 503) return "unavailable";
  return status >= 500 ? "internal" : "bad_request";
}

const DEFAULT_MESSAGES: Partial<Record<ApiErrorCode, string>> = {
  network: "Sem conexão com o servidor. Verifique sua internet e tente de novo.",
  unavailable: "O serviço está indisponível no momento. Tente de novo em instantes.",
  internal: "Algo deu errado do nosso lado. Tente de novo em instantes.",
};

/** Toda falha de chamada à API vira `ApiError`; `message` é pt-BR e pode ir para a tela. */
export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message = DEFAULT_MESSAGES[code] ?? "Não foi possível concluir o pedido.",
    readonly status: number | null = null,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** O item pedido não existe, foi excluído ou é de outra conta. */
export const isNotFoundError = (error: unknown) =>
  error instanceof ApiError && error.code === "not_found";

/** O plano não inclui o recurso, ou o limite dele acabou. */
export const isPlanLimitError = (error: unknown): error is ApiError =>
  error instanceof ApiError &&
  (error.code === "plan_limit_reached" || error.code === "subscription_required");

/** O texto de um erro para a tela: o que a API explicou ou, se a falha é outra, `fallback`. */
export function getErrorMessage(
  error: unknown,
  fallback = "Não deu para salvar. Tente de novo.",
): string {
  return error instanceof ApiError ? error.message : fallback;
}

/** Do que foi criado ou corrigido, as telas só usam o id: o resto elas buscam de novo. */
export const savedItemSchema = z.object({ id: z.string() });

const ErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string().min(1),
    details: z.unknown().optional(),
  }),
});

async function errorFrom(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  const parsed = ErrorEnvelopeSchema.safeParse(body);
  if (!parsed.success)
    return new ApiError(codeFromStatus(response.status), undefined, response.status);
  const { code, message, details } = parsed.data.error;
  return new ApiError(
    SERVER_CODES[code] ?? codeFromStatus(response.status),
    message,
    response.status,
    details,
  );
}

async function authHeader(): Promise<Record<string, string>> {
  const { data } = await getSupabase().auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** Quanto esperar uma resposta: a API de teste leva até uns 50 s para acordar. */
const RESPONSE_TIMEOUT = 60_000;

/** A resposta da API para um pedido com o token da sessão, ou `ApiError`. */
async function send(path: ApiPath, init: RequestInit): Promise<Response> {
  if (!env.apiUrl) throw new ApiError("unavailable", "A API não está configurada.");
  let response: Response;
  try {
    response = await fetch(`${env.apiUrl.replace(/\/+$/, "")}${path}`, {
      ...init,
      headers: { ...init.headers, ...(await authHeader()) },
    });
  } catch (error) {
    // Quem pediu desistiu (saiu da tela, parou a resposta): não é uma falha para mostrar.
    if (error instanceof Error && error.name === "AbortError") throw error;
    // Tempo esgotado: a internet está lá, quem não respondeu foi a API.
    if (error instanceof Error && error.name === "TimeoutError") throw new ApiError("unavailable");
    throw new ApiError("network");
  }
  if (!response.ok) throw await errorFrom(response);
  return response;
}

function withTimeout(signal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(RESPONSE_TIMEOUT);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

/** Chama a API do Guará e valida a resposta com o schema. */
export async function apiRequest<T>(
  path: ApiPath,
  schema: z.ZodType<T>,
  { method = "GET", body, signal }: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const response = await send(path, {
    method,
    signal: withTimeout(signal),
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  // 204 (excluir): sem corpo para ler.
  if (response.status === 204) return schema.parse(undefined);
  return schema.parse(await response.json());
}

/**
 * `POST` que responde em streaming (Server-Sent Events): devolve o corpo para ler aos poucos.
 * Erros antes do streaming (limite, conflito, sessão) chegam em JSON e viram `ApiError`, como no
 * `apiRequest`. Fechar o `signal` corta a conexão (a API para de gerar a resposta). Sem limite de
 * tempo: ele cortaria uma resposta longa no meio.
 */
export async function apiStream(
  path: ApiPath,
  body: unknown,
  signal?: AbortSignal,
): Promise<ReadableStream<Uint8Array>> {
  const response = await send(path, {
    method: "POST",
    signal,
    headers: { Accept: "text/event-stream", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.body) throw new ApiError("internal");
  return response.body;
}

/** Baixa um arquivo da API e devolve o conteúdo e o nome dele. */
export async function apiDownload(path: ApiPath): Promise<{ blob: Blob; fileName: string | null }> {
  const response = await send(path, { signal: withTimeout() });
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const fileName = /filename="?([^";]+)"?/.exec(disposition)?.[1] ?? null;
  return { blob: await response.blob(), fileName };
}

/**
 * Acorda a API de teste, que dorme quando fica parada: o primeiro pedido sai enquanto a pessoa
 * ainda lê a tela. Só adianta trabalho, então uma falha aqui não importa.
 */
export function wakeApi(): void {
  void apiRequest("/v1/health", z.unknown()).catch(() => undefined);
}
