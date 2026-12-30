"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog, DialogText } from "@/components/ui/confirm-dialog";
import { Note } from "@/components/ui/note";
import { getErrorMessage } from "@/lib/api";
import { todayInSaoPaulo } from "@/lib/format";

import {
  getBelongingChanges,
  readBelongingFields,
  toBelongingFields,
  type BelongingFields,
} from "../belonging-input";
import { useRemoveBelonging, useUpdateBelonging, type BelongingView } from "../belongings-screen";
import { BelongingFormFields } from "./belonging-form-fields";

type DialogProps = { belonging: BelongingView; onClose: () => void };

export function EditBelongingDialog({ belonging, onClose }: DialogProps) {
  const update = useUpdateBelonging(belonging.id);
  const [fields, setFields] = useState(() => toBelongingFields(belonging.form));
  const [invalidText, setInvalidText] = useState<string | null>(null);
  const updateFields = (changes: Partial<BelongingFields>) => setFields({ ...fields, ...changes });

  function save() {
    const result = readBelongingFields(fields, todayInSaoPaulo());
    if ("error" in result) return setInvalidText(result.error);
    setInvalidText(null);
    const changes = getBelongingChanges(belonging.form, result.input);
    if (Object.keys(changes).length === 0) return onClose();
    update.mutate(changes, { onSuccess: onClose });
  }

  const errorText = invalidText ?? (update.error ? getErrorMessage(update.error) : null);
  return (
    <ConfirmDialog
      title={`Corrigir ${belonging.name}`}
      onClose={onClose}
      className="max-h-[90dvh] overflow-y-auto md:w-[32.5rem]"
    >
      <div className="flex flex-col gap-4">
        <BelongingFormFields
          kind={belonging.kind}
          fields={fields}
          onChange={updateFields}
          idPrefix="editar"
        />
      </div>
      {errorText && (
        <Note icon="alert-triangle" tone="warning">
          {errorText}
        </Note>
      )}
      <Button variant="primary" size="lg" block disabled={update.isPending} onClick={save}>
        <span>{update.isPending ? "Salvando…" : "Salvar correção"}</span>
      </Button>
    </ConfirmDialog>
  );
}

export function RemoveBelongingDialog({ belonging, onClose }: DialogProps) {
  const router = useRouter();
  const remove = useRemoveBelonging(belonging.id);
  const confirm = () =>
    remove.mutate(undefined, { onSuccess: () => router.replace("/investimentos") });
  return (
    <ConfirmDialog
      title={`Excluir ${belonging.name}`}
      onClose={onClose}
      centered
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            <span>Cancelar</span>
          </Button>
          <Button variant="danger" disabled={remove.isPending} onClick={confirm}>
            <span>{remove.isPending ? "Excluindo…" : "Excluir"}</span>
          </Button>
        </>
      }
    >
      <DialogText>O bem sai do seu patrimônio. Não dá para desfazer.</DialogText>
      {remove.error && (
        <Note icon="alert-triangle" tone="warning">
          {getErrorMessage(remove.error, "Não deu para excluir. Tente de novo.")}
        </Note>
      )}
    </ConfirmDialog>
  );
}
