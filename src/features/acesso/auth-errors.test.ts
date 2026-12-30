import { AuthApiError } from "@supabase/supabase-js";

import { ApiError } from "@/lib/api";

import { AuthFlowError, authErrorCode } from "./auth-errors";

describe("authErrorCode", () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    ["invalid_credentials", "invalid_credentials"],
    ["rate_limited", "rate_limited"],
    ["network", "unavailable"],
    ["internal", "unavailable"],
  ] as const)("erro da API %s vira %s", (apiCode, expected) => {
    expect(authErrorCode(new ApiError(apiCode))).toBe(expected);
  });

  it.each([
    ["same_password", 422, "same_password"],
    ["weak_password", 422, "weak_password"],
    ["otp_expired", 403, "invalid_code"],
    ["otp_disabled", 422, "account_not_found"],
    ["user_already_exists", 422, "already_registered"],
    ["over_request_rate_limit", 429, "rate_limited"],
    ["unexpected_failure", 500, "unavailable"],
  ] as const)("erro do Supabase %s vira %s", (supabaseCode, status, expected) => {
    expect(authErrorCode(new AuthApiError("falhou", status, supabaseCode))).toBe(expected);
  });

  it("só diz que falta internet com o navegador offline", () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    expect(authErrorCode(new ApiError("network"))).toBe("offline");
  });

  it("mantém os próprios erros e trata o desconhecido como indisponível", () => {
    expect(authErrorCode(new AuthFlowError("already_registered"))).toBe("already_registered");
    expect(authErrorCode(new Error("boom"))).toBe("unavailable");
  });
});
