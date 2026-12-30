"use client";

import { useId, useState, type ReactNode } from "react";

import {
  AmountInput,
  CheckboxRow,
  Field,
  FieldHint,
  FieldLabel,
  TextInput,
} from "@/components/ui/form";
import { Note } from "@/components/ui/note";
import { shiftMonth } from "@/lib/live-format";
import { cn } from "@/lib/utils";

import {
  getCurrentMonth,
  MAX_NAME_LENGTH,
  readPlannedExpense,
  type PlannedExpenseFields,
  type PlannedExpenseInput,
} from "../planned-expense-input";
import { MonthField } from "./month-field";

/**
 * Nome, valor por mês, mês de início e (opcional) o último mês de um gasto futuro. Confere antes
 * de enviar; os botões ficam com quem usa.
 */
export function PlannedExpenseForm({
  initialFields,
  apiError,
  onSubmit,
  actions,
  formId,
}: {
  initialFields: PlannedExpenseFields;
  apiError: string | null;
  onSubmit: (input: PlannedExpenseInput) => void;
  /** Botões do formulário (dentro do `<form>`; o principal é `type="submit"`). */
  actions: ReactNode;
  formId?: string;
}) {
  const id = useId();
  const currentMonth = getCurrentMonth();
  const [fields, setFields] = useState(initialFields);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const error = fieldError ?? apiError;

  const change = (changes: Partial<PlannedExpenseFields>) =>
    setFields((current) => ({ ...current, ...changes }));

  const submit = () => {
    const result = readPlannedExpense(fields, currentMonth);
    setFieldError("error" in result ? result.error : null);
    if ("input" in result) onSubmit(result.input);
  };

  return (
    <form
      id={formId}
      noValidate
      className="m-0 flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      {/* Os campos se arrumam pela largura deles (lado a lado na tela cheia, empilhados no celular
          e no diálogo de edição). O container fica só nos campos: os botões (`actions`) seguem
          o `@tab` da página. */}
      <div className="@container/plano flex flex-col gap-5">
        <div className="grid grid-cols-1 items-start gap-5 @min-[44rem]/plano:grid-cols-2 @min-[44rem]/plano:gap-x-4">
          <Field>
            <FieldLabel htmlFor={`${id}-nome`}>Nome</FieldLabel>
            <TextInput
              id={`${id}-nome`}
              value={fields.name}
              maxLength={MAX_NAME_LENGTH}
              placeholder="Ex.: Parcela do carro"
              onChange={(event) => change({ name: event.target.value })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-valor`}>Valor por mês</FieldLabel>
            <AmountInput
              id={`${id}-valor`}
              value={fields.amount}
              placeholder="R$ 0,00"
              className="h-16 text-28 @min-[44rem]/plano:h-13 @min-[44rem]/plano:text-22"
              onChange={(event) => change({ amount: event.target.value })}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 items-start gap-5 @min-[30rem]/plano:grid-cols-2 @min-[30rem]/plano:gap-x-4">
          <Field>
            <FieldLabel htmlFor={`${id}-inicio`}>Começa em</FieldLabel>
            <MonthField
              id={`${id}-inicio`}
              value={fields.startMonth}
              onChange={(startMonth) => change({ startMonth })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-fim`} className={cn(!fields.hasEnd && "text-caption")}>
              Último mês
            </FieldLabel>
            <MonthField
              id={`${id}-fim`}
              value={fields.hasEnd ? fields.endMonth : ""}
              disabled={!fields.hasEnd}
              min={shiftMonth(currentMonth, 1)}
              onChange={(endMonth) => change({ endMonth })}
            />
          </Field>
        </div>
        <CheckboxRow
          id={`${id}-sem-fim`}
          label="Sem data para acabar"
          description="Ex.: aluguel ou mensalidade sem prazo"
          checked={!fields.hasEnd}
          onCheckedChange={(checked) => change({ hasEnd: !checked })}
        />
        <FieldHint>
          Entra só na previsão dos meses que ainda vão chegar. O mês atual mostra sempre o que já
          foi gasto de verdade.
        </FieldHint>
        {error && (
          <Note icon="alert-triangle" tone="warning" className="text-14">
            <span role="alert">{error}</span>
          </Note>
        )}
      </div>
      {actions}
    </form>
  );
}
