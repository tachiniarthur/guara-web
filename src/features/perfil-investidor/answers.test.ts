import { firstUnanswered, toProfileAnswers } from "./answers";

const options = (...ids: string[]) => ids.map((id) => ({ id, label: id }));
const questions = [
  { id: "goal", label: "Objetivo?", why: "", options: options("protect", "growth") },
  { id: "horizon", label: "Prazo?", why: "", options: options("lt_1y", "gt_10y") },
];

describe("toProfileAnswers", () => {
  it("troca a posição marcada pelo id da opção", () => {
    expect(toProfileAnswers(questions, { 1: 1, 2: 0 })).toEqual({
      goal: "growth",
      horizon: "lt_1y",
    });
  });

  it("não monta o envio se falta resposta ou se a opção não existe mais", () => {
    expect(toProfileAnswers(questions, { 1: 1 })).toBeNull();
    expect(toProfileAnswers(questions, { 1: 1, 2: 5 })).toBeNull();
  });
});

describe("firstUnanswered", () => {
  it("acha a primeira pergunta pulada antes da atual", () => {
    expect(firstUnanswered({ 1: 0, 3: 1 }, 4)).toBe(2);
    expect(firstUnanswered({ 1: 0, 2: 0 }, 3)).toBeNull();
    expect(firstUnanswered({}, 1)).toBeNull();
  });
});
