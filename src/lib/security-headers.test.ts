import { describe, expect, it } from "vitest";

import { getSecurityHeaders } from "./security-headers";

const policyOf = (environment: Parameters<typeof getSecurityHeaders>[0]) =>
  getSecurityHeaders(environment).find(({ key }) => key === "Content-Security-Policy")?.value;

describe("getSecurityHeaders", () => {
  it("só deixa mandar dados para o site, a API e o login", () => {
    const policy = policyOf({
      apiUrl: "https://api.exemplo.com/base",
      supabaseUrl: "https://projeto.supabase.co",
      isDevelopment: false,
    });
    expect(policy).toContain(
      "connect-src 'self' https://api.exemplo.com https://projeto.supabase.co;",
    );
    expect(policy).toContain("script-src 'self' 'unsafe-inline';");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("form-action 'self'");
    expect(policy).toContain("frame-ancestors 'none'");
  });

  it("no protótipo, sem API nem login, só o próprio site", () => {
    expect(policyOf({ isDevelopment: false })).toContain("connect-src 'self';");
  });

  it("eval e WebSocket só em desenvolvimento", () => {
    expect(policyOf({ isDevelopment: true })).toContain("'unsafe-eval'");
    expect(policyOf({ isDevelopment: false })).not.toMatch(/unsafe-eval|ws:/);
  });
});
