"use client";

import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useGoalDraft, type GoalDraft } from "@/stores/goal-draft";

/** Abre a meta nova já com o valor, o prazo e o guardado da simulação. */
export function TurnIntoGoalButton({ draft }: { draft: GoalDraft }) {
  const setDraft = useGoalDraft((state) => state.setDraft);
  return (
    <ButtonLink href="/metas/nova" variant="light" onClick={() => setDraft(draft)}>
      <Icon name="flag" size={18} />
      <span>Transformar em meta</span>
    </ButtonLink>
  );
}
