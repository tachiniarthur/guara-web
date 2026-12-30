import { useState } from "react";

import type { ProfileKind } from "./investor-profile";

export type ProfileChoice = {
  /** O perfil que vale agora. */
  current: ProfileKind;
  /** O que a pessoa escolheu no lugar do indicado; `null` = vale o do questionário. */
  override: ProfileKind | null;
  /** A última comparação aberta; continua aqui enquanto o painel recolhe. */
  comparison: { base: ProfileKind; other: ProfileKind } | null;
  isComparing: boolean;
  /** O perfil que espera o aceite do termo. */
  pending: ProfileKind | null;
  compareWith: (other: ProfileKind) => void;
  closeComparison: () => void;
  /** Escolhe o perfil comparado: o indicado vale na hora; outro abre o termo. */
  chooseCompared: () => void;
  acceptTerm: () => void;
  declineTerm: () => void;
};

/** A escolha de outro perfil no resultado: comparar, aceitar o termo ou voltar ao indicado. */
export function useProfileChoice(suggested: ProfileKind): ProfileChoice {
  const [override, setOverride] = useState<ProfileKind | null>(null);
  const [comparison, setComparison] = useState<ProfileChoice["comparison"]>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [pending, setPending] = useState<ProfileKind | null>(null);
  const current = override ?? suggested;

  return {
    current,
    override,
    comparison,
    isComparing,
    pending,
    compareWith: (other) => {
      // Tocar no perfil que já vale fecha a comparação.
      if (other === current) return setIsComparing(false);
      setComparison({ base: current, other });
      setIsComparing(true);
    },
    closeComparison: () => setIsComparing(false),
    chooseCompared: () => {
      if (!comparison) return;
      if (comparison.other !== suggested) return setPending(comparison.other);
      setOverride(null);
      setIsComparing(false);
    },
    acceptTerm: () => {
      setOverride(pending);
      setPending(null);
      setIsComparing(false);
    },
    declineTerm: () => setPending(null),
  };
}
