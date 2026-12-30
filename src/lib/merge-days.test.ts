import { describe, expect, it } from "vitest";

import { mergeDays } from "./merge-days";

const day = (date: string, ...items: string[]) => ({ date, title: date, items });

describe("mergeDays", () => {
  it("junta o dia que continuou na página seguinte", () => {
    const pages = [day("2026-11-05", "a"), day("2026-11-05", "b"), day("2026-11-04", "c")];
    expect(mergeDays(pages)).toEqual([day("2026-11-05", "a", "b"), day("2026-11-04", "c")]);
  });
});
