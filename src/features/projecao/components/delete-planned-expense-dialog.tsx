"use client";

import { Button } from "@/components/ui/button";
import { ConfirmDialog, DialogText } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { getErrorMessage } from "@/lib/api";

import { useDeletePlannedExpense, type PlannedExpenseItem } from "../planned-expenses";

export function DeletePlannedExpenseDialog({
  expense,
  onClose,
}: {
  expense: PlannedExpenseItem;
  onClose: () => void;
}) {
  const remove = useDeletePlannedExpense(expense.id);
  return (
    <ConfirmDialog
      title={`Apagar ${expense.name}?`}
      centered
      onClose={onClose}
      actions={
        <>
          <Button variant="ghost" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            size="md"
            disabled={remove.isPending}
            onClick={() => remove.mutate(undefined, { onSuccess: onClose })}
          >
            <Icon name="trash" size={18} />
            <span>Apagar</span>
          </Button>
        </>
      }
    >
      <DialogText>
        Ele sai da previsão dos próximos meses.
        {expense.isDetected && " A sugestão desse gasto não volta a aparecer."}
      </DialogText>
      {remove.error && (
        <p role="alert" className="m-0 text-13 text-urucum">
          {getErrorMessage(remove.error, "Não deu para apagar. Tente de novo.")}
        </p>
      )}
    </ConfirmDialog>
  );
}
