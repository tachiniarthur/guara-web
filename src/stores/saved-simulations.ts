import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** Uma simulação salva, na conta ou neste navegador, como a lista mostra. */
export type SavedSimulation = {
  id: string;
  kind: "retirement" | "goal" | "spending_cut";
  kindLabel: string;
  name: string;
  /** "R$ 1.310/mês" */
  value: string;
  summary: string;
  /** "Salva em 16/11/2026" */
  savedLabel: string;
};

type SavedSimulationsState = {
  /** Da mais nova para a mais antiga. */
  items: SavedSimulation[];
  add: (item: SavedSimulation) => void;
  remove: (id: string) => void;
};

/** Como a versão anterior do site guardava cada simulação. */
type LegacySimulation = {
  id: string;
  tipo: "Aposentadoria" | "Objetivo" | "Corte de gasto";
  nome: string;
  valor: string;
  resumo: string;
  salva: string;
};

const KIND_BY_LEGACY_LABEL: Record<LegacySimulation["tipo"], SavedSimulation["kind"]> = {
  Aposentadoria: "retirement",
  Objetivo: "goal",
  "Corte de gasto": "spending_cut",
};

/** Converte o que já estava salvo no navegador, para ninguém perder simulações. */
function migrateSavedSimulations(stored: unknown, version: number) {
  if (version >= 1) return stored as SavedSimulationsState;
  const items = (stored as { items?: LegacySimulation[] } | undefined)?.items ?? [];
  return {
    items: items.map((item): SavedSimulation => ({
      id: item.id,
      kind: KIND_BY_LEGACY_LABEL[item.tipo],
      kindLabel: item.tipo,
      name: item.nome,
      value: item.valor,
      summary: item.resumo,
      savedLabel: item.salva,
    })),
  } as SavedSimulationsState;
}

/**
 * Simulações salvas só neste navegador: a de aposentadoria (a conta pede a idade, que o simulador
 * não pergunta) e, no protótipo, todas.
 */
export const useSavedSimulations = create<SavedSimulationsState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set((state) => ({ items: [item, ...state.items.filter((i) => i.id !== item.id)] })),
      remove: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
    }),
    {
      name: "guara-saved-simulations",
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate: migrateSavedSimulations,
    },
  ),
);
