"use client";

import { Button, ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useGoalDraft, type GoalDraft } from "@/stores/goal-draft";

/** Abre a meta nova já com o valor, o prazo e o guardado da simulação. */
export function TurnIntoGoalButton({
  draft,
  isOutdated,
}: {
  draft: GoalDraft;
  /** Os números na tela não são os dos controles: recalculando ou o cálculo falhou. */
  isOutdated: boolean;
}) {
  const setDraft = useGoalDraft((state) => state.setDraft);
  const content = (
    <>
      <Icon name="flag" size={18} />
      <span>Transformar em meta</span>
    </>
  );
  if (isOutdated) {
    return (
      <Button variant="light" disabled>
        {content}
      </Button>
    );
  }
  return (
    <ButtonLink href="/metas/nova" variant="light" onClick={() => setDraft(draft)}>
      {content}
    </ButtonLink>
  );
}
