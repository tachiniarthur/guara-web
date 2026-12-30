"use client";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { getErrorMessage } from "@/lib/api";

import { getSavedExpenseFields } from "../planned-expense-input";
import { useUpdatePlannedExpense, type PlannedExpenseItem } from "../planned-expenses";
import { PlannedExpenseForm } from "./planned-expense-form";

export function EditPlannedExpenseDialog({
  expense,
  onClose,
}: {
  expense: PlannedExpenseItem;
  onClose: () => void;
}) {
  const update = useUpdatePlannedExpense(expense.id);
  return (
    <ConfirmDialog title={`Editar ${expense.name}`} onClose={onClose}>
      <PlannedExpenseForm
        initialFields={getSavedExpenseFields(expense)}
        apiError={update.error && getErrorMessage(update.error, "Não deu para salvar as mudanças.")}
        onSubmit={(input) => update.mutate(input, { onSuccess: onClose })}
        actions={
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button variant="ghost" size="md" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" size="md" disabled={update.isPending}>
              <Icon name="check" size={18} />
              <span>{update.isPending ? "Salvando…" : "Salvar"}</span>
            </Button>
          </div>
        }
      />
    </ConfirmDialog>
  );
}
