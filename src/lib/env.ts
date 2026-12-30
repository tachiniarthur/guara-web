import * as z from "zod";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;
const optionalUrl = z.preprocess(emptyToUndefined, z.url().optional());

/**
 * Configuração pública (vai no bundle do navegador; nenhuma chave secreta aqui). Lida com
 * `process.env.NEXT_PUBLIC_X` estático para o Next embutir no build.
 */
export const env = z
  .object({
    apiUrl: optionalUrl,
    supabaseUrl: optionalUrl,
    supabaseKey: z.preprocess(emptyToUndefined, z.string().optional()),
  })
  .parse({
    apiUrl: process.env.NEXT_PUBLIC_API_URL,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });

const requiredForLive = [env.apiUrl, env.supabaseUrl, env.supabaseKey];
const configuredCount = requiredForLive.filter(Boolean).length;

// Falha no build em vez de publicar, em silêncio, o protótipo no lugar do site de verdade.
if (configuredCount > 0 && configuredCount < requiredForLive.length) {
  throw new Error(
    "Configuração incompleta: defina NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SUPABASE_URL e " +
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY juntas, ou nenhuma delas (protótipo).",
  );
}

/**
 * Com a API e o Supabase configurados, o site usa login e dados de verdade. Sem eles, continua
 * o protótipo navegável, com os dados de exemplo e sem login.
 */
export const isLive = configuredCount === requiredForLive.length;
