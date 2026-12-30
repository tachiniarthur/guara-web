import { formatYearlyRate, toPremisesQuery } from "./premises";

describe("toPremisesQuery", () => {
  it("sem mudanças, fica vazia: a API usa os números da pessoa", () => {
    expect(toPremisesQuery({})).toBe("");
  });

  it("manda só o que mudou, com as listas separadas por vírgula", () => {
    expect(toPremisesQuery({ years: 30, includes: ["properties", "private_pension"] })).toBe(
      "years=30&includes=properties%2Cprivate_pension",
    );
  });

  it("desmarcar tudo continua sendo uma escolha", () => {
    expect(toPremisesQuery({ includes: [] })).toBe("includes=");
  });
});

it("formatYearlyRate mostra sempre uma casa", () => {
  expect(formatYearlyRate(4)).toBe("4,0% a.a.");
});
