import { readFileSync } from "node:fs";

import { defineConfig } from "@hey-api/openapi-ts";

/**
 * Tipos e schemas das respostas que o site usa, gerados do contrato da API. Para atualizar: `pnpm openapi:export` no `guara-api` e `pnpm api:generate` aqui.
 */
const CONTRACT_FILE = process.env.OPENAPI_FILE ?? "../guara-api/openapi.json";

/** As respostas por tela (`/v1/screens/...`) e os módulos lidos ou gravados fora delas. */
const TAGS = [
  "screens",
  "auth",
  "users",
  "plans",
  "onboarding",
  "investor-profile",
  "notifications",
  "chat",
];

/**
 * Tira do contrato o que só incharia os schemas do navegador: a expressão regular que repete o
 * `format` (datas, uuid) e os limites do inteiro seguro.
 */
function withoutNoise(key: string, value: unknown): unknown {
  if (value === Number.MAX_SAFE_INTEGER || value === Number.MIN_SAFE_INTEGER) return undefined;
  if (typeof value !== "object" || value === null || !("format" in value)) return value;
  return { ...value, pattern: undefined };
}

const contract: unknown = JSON.parse(readFileSync(CONTRACT_FILE, "utf8"), withoutNoise);

export default defineConfig({
  input: contract as Record<string, unknown>,
  output: {
    path: "src/lib/api-contract",
    clean: true,
    entryFile: false,
    postProcess: ["prettier"],
  },
  parser: { filters: { tags: { include: TAGS } } },
  plugins: ["@hey-api/typescript", { name: "zod", compatibilityVersion: 4 }],
});
