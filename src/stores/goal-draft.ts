import { create } from "zustand";

/** Os números de uma simulação a caminho do formulário de meta nova. */
export type GoalDraft = {
  name: string;
  targetCents: number;
  targetDate: string;
  currentAmountCents: number;
  /** Explica o alvo quando ele difere do valor visto na simulação. */
  note: string | null;
};

type GoalDraftState = { draft: GoalDraft | null; setDraft: (draft: GoalDraft | null) => void };

/**
 * "Transformar em meta" deixa os números aqui e a tela de meta nova os usa. Só na memória: valores
 * da pessoa não vão para o endereço da página nem para o histórico do navegador.
 */
export const useGoalDraft = create<GoalDraftState>()((set) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
}));
