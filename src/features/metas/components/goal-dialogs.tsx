"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog, DialogText } from "@/components/ui/confirm-dialog";
import { Note } from "@/components/ui/note";
import { todayInSaoPaulo } from "@/lib/format";

import { getGoalErrorText } from "../goal-errors";
import { getGoalChanges, readGoalFields, toGoalFields, type GoalFields } from "../goal-input";
import { useRemoveGoal, useUpdateGoal, type GoalView } from "../goals-screen";
import { GoalBasicFields, GoalProgressFields } from "./goal-fields";

type GoalDialogProps = { goal: GoalView; onClose: () => void };

export function EditGoalDialog({ goal, onClose }: GoalDialogProps) {
  const updateGoal = useUpdateGoal(goal.id);
  const [fields, setFields] = useState(() => toGoalFields(goal.form));
  const [invalidText, setInvalidText] = useState<string | null>(null);
  const updateFields = (changes: Partial<GoalFields>) => setFields({ ...fields, ...changes });

  function save() {
    const result = readGoalFields(fields, {
      today: todayInSaoPaulo(),
      savedDate: goal.form.targetDate,
    });
    if ("error" in result) return setInvalidText(result.error);
    setInvalidText(null);
    const changes = getGoalChanges(goal.form, result.input);
    if (Object.keys(changes).length === 0) return onClose();
    updateGoal.mutate(changes, { onSuccess: onClose });
  }

  const errorText = invalidText ?? (updateGoal.error ? getGoalErrorText(updateGoal.error) : null);
  return (
    <ConfirmDialog
      title={`Corrigir ${goal.name}`}
      onClose={onClose}
      className="max-h-[90dvh] overflow-y-auto md:w-[34rem]"
    >
      <div className="flex flex-col gap-4">
        <GoalBasicFields fields={fields} onChange={updateFields} idPrefix="editar-meta" />
        <GoalProgressFields fields={fields} onChange={updateFields} idPrefix="editar-meta" />
      </div>
      {errorText && (
        <Note icon="alert-triangle" tone="warning">
          {errorText}
        </Note>
      )}
      <Button variant="primary" size="lg" block disabled={updateGoal.isPending} onClick={save}>
        <span>{updateGoal.isPending ? "Salvando…" : "Salvar"}</span>
      </Button>
    </ConfirmDialog>
  );
}

export function RemoveGoalDialog({ goal, onClose }: GoalDialogProps) {
  const router = useRouter();
  const removeGoal = useRemoveGoal(goal.id);
  return (
    <ConfirmDialog
      title={`Excluir ${goal.name}`}
      onClose={onClose}
      centered
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            <span>Cancelar</span>
          </Button>
          <Button
            variant="danger"
            disabled={removeGoal.isPending}
            onClick={() =>
              removeGoal.mutate(undefined, { onSuccess: () => router.replace("/metas") })
            }
          >
            <span>{removeGoal.isPending ? "Excluindo…" : "Excluir"}</span>
          </Button>
        </>
      }
    >
      <DialogText>
        A meta sai da lista. As posições vinculadas continuam na carteira. Não dá para desfazer.
      </DialogText>
      {removeGoal.error && (
        <Note icon="alert-triangle" tone="warning">
          {getGoalErrorText(removeGoal.error)}
        </Note>
      )}
    </ConfirmDialog>
  );
}
