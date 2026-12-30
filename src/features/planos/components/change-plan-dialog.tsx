"use client";

import { Button } from "@/components/ui/button";
import { ConfirmDialog, DialogText } from "@/components/ui/confirm-dialog";
import { Note } from "@/components/ui/note";
import { getErrorMessage } from "@/lib/api";
import { useSession } from "@/lib/session";

import { useActivatePlan, type BillingPeriod, type PlanOffer } from "../plans-screen";

/** Confirma a troca de plano, com o preço do período escolhido e o que muda nos bancos. */
export function ChangePlanDialog({
  plan,
  period,
  onClose,
}: {
  plan: PlanOffer;
  period: BillingPeriod;
  onClose: () => void;
}) {
  const { live } = useSession();
  const activate = useActivatePlan();
  const title = `Mudar para o ${plan.name}?`;

  function confirm() {
    if (!live) return onClose();
    activate.mutate({ planId: plan.id, billingPeriod: period }, { onSuccess: onClose });
  }

  return (
    <ConfirmDialog
      title={title}
      onClose={onClose}
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            <span>Voltar</span>
          </Button>
          <Button variant="primary" size="md" disabled={activate.isPending} onClick={confirm}>
            <span>{activate.isPending ? "Mudando…" : `Mudar para o ${plan.name}`}</span>
          </Button>
        </>
      }
    >
      <DialogText>{`O ${plan.name} custa ${plan.prices[period].spokenLabel}.`}</DialogText>
      {plan.downgradeNotice && (
        <Note icon="alert-triangle" tone="warning">
          {plan.downgradeNotice.long}
        </Note>
      )}
      {activate.error && (
        <p role="alert" className="m-0 text-14 text-urucum">
          {getErrorMessage(activate.error, "Não deu para mudar de plano agora. Tente de novo.")}
        </p>
      )}
    </ConfirmDialog>
  );
}
