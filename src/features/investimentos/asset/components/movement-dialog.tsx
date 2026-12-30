"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, FieldHint, FieldLabel, RadioCard, TextInput } from "@/components/ui/form";
import { Note } from "@/components/ui/note";
import { getErrorMessage } from "@/lib/api";
import { todayInSaoPaulo } from "@/lib/format";
import { cn } from "@/lib/utils";

import { readMovement, type MovementFields, type MovementKind } from "../asset-input";
import { useAddMovement, type AssetPosition } from "../asset-screen";

const MOVEMENT_KINDS: { kind: MovementKind; title: string; description: string }[] = [
  { kind: "contribution", title: "Aporte", description: "Dinheiro que entrou" },
  { kind: "redemption", title: "Resgate", description: "Dinheiro que saiu" },
];

const SAVE_LABELS: Record<MovementKind, string> = {
  contribution: "Registrar aporte",
  redemption: "Registrar resgate",
};

/** Aporte ou resgate: a API recalcula a quantidade e o preço médio. */
export function MovementDialog({
  position,
  onClose,
}: {
  position: AssetPosition;
  onClose: () => void;
}) {
  const add = useAddMovement(position.id);
  const [fields, setFields] = useState<MovementFields>(() => ({
    kind: "contribution",
    amount: "",
    quantity: "",
    occurredOn: todayInSaoPaulo(),
  }));
  const [invalidText, setInvalidText] = useState<string | null>(null);
  const updateFields = (changes: Partial<MovementFields>) => setFields({ ...fields, ...changes });

  function save() {
    const result = readMovement(fields, position, todayInSaoPaulo());
    if ("error" in result) return setInvalidText(result.error);
    setInvalidText(null);
    add.mutate(result.movement, { onSuccess: onClose });
  }

  const saveError = add.error
    ? getErrorMessage(add.error, "Não deu para registrar. Tente de novo.")
    : null;
  const errorText = invalidText ?? saveError;
  return (
    <ConfirmDialog
      title={`Registrar movimentação em ${position.name}`}
      heading="Registrar movimentação"
      onClose={onClose}
      className="md:w-[30rem] lg:w-[32.5rem]"
    >
      <fieldset aria-label="Tipo" className="m-0 grid grid-cols-2 gap-3 border-none p-0">
        {MOVEMENT_KINDS.map(({ kind, title, description }) => (
          <RadioCard
            key={kind}
            name="tipo"
            title={title}
            description={description}
            checked={fields.kind === kind}
            onChange={() => updateFields({ kind })}
          />
        ))}
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <Field>
          <FieldLabel htmlFor="mov-valor">
            {position.form.currency === "USD" ? "Valor (US$)" : "Valor (R$)"}
          </FieldLabel>
          <TextInput
            id="mov-valor"
            inputMode="decimal"
            value={fields.amount}
            onChange={(event) => updateFields({ amount: event.target.value })}
          />
        </Field>
        {position.hasTicker && (
          <Field>
            <FieldLabel htmlFor="mov-quantidade">Quantidade</FieldLabel>
            <TextInput
              id="mov-quantidade"
              inputMode="decimal"
              value={fields.quantity}
              onChange={(event) => updateFields({ quantity: event.target.value })}
            />
          </Field>
        )}
        <Field className={cn(position.hasTicker && "col-span-2")}>
          <FieldLabel htmlFor="mov-data">Data</FieldLabel>
          <TextInput
            id="mov-data"
            type="date"
            max={todayInSaoPaulo()}
            value={fields.occurredOn}
            onChange={(event) => updateFields({ occurredOn: event.target.value })}
          />
        </Field>
      </div>
      <FieldHint>Com custos e taxas. A data não pode ser futura.</FieldHint>
      {errorText && (
        <Note icon="alert-triangle" tone="warning">
          {errorText}
        </Note>
      )}
      <Button variant="primary" size="lg" block disabled={add.isPending} onClick={save}>
        <span>{add.isPending ? "Registrando…" : SAVE_LABELS[fields.kind]}</span>
      </Button>
    </ConfirmDialog>
  );
}
