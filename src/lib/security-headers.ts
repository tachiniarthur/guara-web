/** Endereços públicos com que o site conversa e o modo em que ele roda. */
interface SiteEnvironment {
  apiUrl?: string;
  supabaseUrl?: string;
  /** `next dev`: o React usa `eval` para depurar e o recarregamento usa WebSocket. */
  isDevelopment: boolean;
}

interface Header {
  key: string;
  value: string;
}

const TWO_YEARS_IN_SECONDS = 63_072_000;

/**
 * Cabeçalhos de segurança em toda resposta (páginas e arquivos de `public/`):
 * - só entram scripts, imagens e fontes do próprio site, e os dados só vão para a API e o login;
 * - o site não abre dentro de iframe de outro endereço (clickjacking);
 * - o navegador só usa HTTPS e não adivinha o tipo de um arquivo (`nosniff`);
 * - outros sites recebem só a origem como referência, nunca o caminho;
 * - câmera, microfone e localização ficam desligados (o site não usa).
 */
export function getSecurityHeaders(environment: SiteEnvironment): Header[] {
  return [
    { key: "Content-Security-Policy", value: getContentSecurityPolicy(environment) },
    { key: "Strict-Transport-Security", value: `max-age=${TWO_YEARS_IN_SECONDS}` },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ];
}

/**
 * `'unsafe-inline'` em scripts é o preço das telas geradas no build (`docs/performance.md`): os
 * scripts embutidos pelo Next só poderiam ter `nonce` se cada página fosse montada a cada pedido.
 * Mesmo assim, um script injetado não carrega código de fora nem manda dados para outro endereço.
 */
function getContentSecurityPolicy({ apiUrl, supabaseUrl, isDevelopment }: SiteEnvironment): string {
  const connections = [apiUrl, supabaseUrl].flatMap((url) => (url ? [new URL(url).origin] : []));
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(isDevelopment ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...connections, ...(isDevelopment ? ["ws:"] : [])],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}
