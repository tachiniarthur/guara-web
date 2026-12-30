"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog, DialogText } from "@/components/ui/confirm-dialog";
import { Field, FieldHint, FieldLabel, TextInput } from "@/components/ui/form";
import { Note } from "@/components/ui/note";
import { getErrorMessage } from "@/lib/api";

import { getEditableNumbers, readPositionFields, toPositionFields } from "../asset-input";
import { useUpdatePosition, type AssetPosition } from "../asset-screen";

/** Correção do nome e, conforme a posição, de quantidade e preço médio ou do valor de hoje. */
export function EditPositionDialog({
  position,
  onClose,
}: {
  position: AssetPosition;
  onClose: () => void;
}) {
  const update = useUpdatePosition(position.id);
  const [fields, setFields] = useState(() => toPositionFields(position));
  const [invalidText, setInvalidText] = useState<string | null>(null);
  const editable = getEditableNumbers(position);
  const updateFields = (changes: Partial<typeof fields>) => setFields({ ...fields, ...changes });

  function save() {
    const result = readPositionFields(fields, position);
    if ("error" in result) return setInvalidText(result.error);
    setInvalidText(null);
    if (Object.keys(result.changes).length === 0) return onClose();
    update.mutate(result.changes, { onSuccess: onClose });
  }

  const errorText = invalidText ?? (update.error ? getErrorMessage(update.error) : null);
  return (
    <ConfirmDialog
      title={`Corrigir ${position.name}`}
      onClose={onClose}
      className="md:w-[30rem] lg:w-[32.5rem]"
    >
      <DialogText>
        Correção não conta como aporte nem resgate. Para registrar dinheiro que entrou ou saiu, use
        &quot;Registrar movimentação&quot;.
      </DialogText>
      <Field>
        <FieldLabel htmlFor="ativo-nome">Nome</FieldLabel>
        <TextInput
          id="ativo-nome"
          value={fields.name}
          maxLength={120}
          onChange={(event) => updateFields({ name: event.target.value })}
        />
      </Field>
      {editable === "purchase" && (
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="ativo-quantidade">Quantidade</FieldLabel>
            <TextInput
              id="ativo-quantidade"
              inputMode="decimal"
              value={fields.quantity}
              onChange={(event) => updateFields({ quantity: event.target.value })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="ativo-preco">Preço médio (R$)</FieldLabel>
            <TextInput
              id="ativo-preco"
              inputMode="decimal"
              value={fields.averagePrice}
              onChange={(event) => updateFields({ averagePrice: event.target.value })}
            />
          </Field>
        </div>
      )}
      {editable === "value" && (
        <Field>
          <FieldLabel htmlFor="ativo-valor">Valor de hoje (R$)</FieldLabel>
          <TextInput
            id="ativo-valor"
            inputMode="decimal"
            value={fields.currentValue}
            onChange={(event) => updateFields({ currentValue: event.target.value })}
          />
          <FieldHint>O valor que aparece no extrato da instituição.</FieldHint>
        </Field>
      )}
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
