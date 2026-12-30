import { describe, expect, it } from "vitest";

import { ApiError } from "./api";
import { shouldRetryQuery } from "./api-query";

describe("shouldRetryQuery", () => {
  it("tenta mais uma vez quando a falha pode passar", () => {
    for (const error of [
      new ApiError("network"),
      new ApiError("internal", undefined, 500),
      new ApiError("rate_limited", undefined, 429),
      new Error("resposta fora do formato"),
    ]) {
      expect(shouldRetryQuery(0, error)).toBe(true);
      expect(shouldRetryQuery(1, error)).toBe(false);
    }
  });

  it("não insiste numa recusa", () => {
    expect(shouldRetryQuery(0, new ApiError("not_found", undefined, 404))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError("forbidden", undefined, 403))).toBe(false);
  });
});
