import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** Questionário do onboarding ou o "Refazer perfil" de Meu perfil (respostas separadas). */
export type QuestionnaireScope = "onboarding" | "refazer";

/** Opção escolhida em cada pergunta: número da pergunta (1, 2…) → posição da opção (0, 1…). */
export type AnswerMap = Record<number, number>;

type ProfileAnswersState = {
  answers: Record<QuestionnaireScope, AnswerMap>;
  answer: (scope: QuestionnaireScope, question: number, option: number) => void;
  /** Esquece as respostas depois de gravar o perfil: o próximo questionário começa vazio. */
  reset: (scope: QuestionnaireScope) => void;
};

/**
 * Respostas do questionário de perfil. Começam vazias: a pessoa escolhe cada uma, e só avança
 * escolhendo. Guardadas na aba, para voltar uma pergunta sem perder o que marcou.
 */
export const useProfileAnswers = create<ProfileAnswersState>()(
  persist(
    (set) => ({
      answers: { onboarding: {}, refazer: {} },
      answer: (scope, question, option) =>
        set((state) => ({
          answers: { ...state.answers, [scope]: { ...state.answers[scope], [question]: option } },
        })),
      reset: (scope) => set((state) => ({ answers: { ...state.answers, [scope]: {} } })),
    }),
    { name: "guara-profile-answers", storage: createJSONStorage(() => sessionStorage) },
  ),
);
