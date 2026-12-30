import type { AnswerMap } from "@/stores/profile-answers";

import type { Questionnaire } from "./investor-profile";

/** As respostas no formato da API (`{ horizon: "3_10y", … }`). */
export type ProfileAnswers = Record<string, string>;

/** As respostas marcadas no formato da API; `null` se falta alguma ou a opção não existe mais. */
export function toProfileAnswers(
  questions: Questionnaire["questions"],
  marked: AnswerMap,
): ProfileAnswers | null {
  const answers: ProfileAnswers = {};
  for (const [index, question] of questions.entries()) {
    const option = question.options[marked[index + 1] ?? -1];
    if (!option) return null;
    answers[question.id] = option.id;
  }
  return answers;
}

/** Número da primeira pergunta sem resposta antes de `before`; `null` se não falta nenhuma. */
export function firstUnanswered(marked: AnswerMap, before: number): number | null {
  for (let number = 1; number < before; number += 1) {
    if (marked[number] === undefined) return number;
  }
  return null;
}
