"use client";

import { useId, useState } from "react";

import { toggleChipClass } from "@/components/ui/chip";
import { Field, FieldHint, FieldLabel, TextInput } from "@/components/ui/form";
import { formatCurrency } from "@/lib/format";
import { parseMoneyInput } from "@/lib/money-input";
import { usePrivacy } from "@/stores/privacy";

import type { ChoiceControl, RangeControl } from "../simulator-screen";

/** Controle deslizante: o valor escolhido aparece na hora; os limites e a dica vêm da API. */
export function RangePremise({
  label,
  control,
  value = control.value,
  formatValue,
  onChange,
}: {
  label: string;
  control: RangeControl;
  value?: number;
  formatValue: (value: number) => string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex justify-between gap-2 text-14">
        <label htmlFor={id} className="font-bold">
          {label}
        </label>
        <span className="font-bold tabular-nums">{formatValue(value)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={control.min}
        max={control.max}
        step={control.step}
        value={value}
        aria-valuetext={formatValue(value)}
        onChange={(event) => onChange(Number(event.target.value))}
        className="m-0 h-7 w-full accent-arara"
      />
      <span className="text-12 text-caption">{control.hint}</span>
    </div>
  );
}

/** Campo de dinheiro: começa com o valor da pessoa e aceita o que ela digitar; vazio vale zero. */
export function MoneyPremise({
  label,
  control,
  onChange,
}: {
  label: string;
  control: { cents: number; hint: string };
  onChange: (cents: number) => void;
}) {
  const id = useId();
  const [text, setText] = useState(() => formatCurrency(control.cents));
  const areValuesHidden = usePrivacy((state) => state.hidden);
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <TextInput
        id={id}
        inputMode="decimal"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          onChange(parseMoneyInput(event.target.value) ?? 0);
        }}
        // O campo já abre com o valor da pessoa: com "ocultar valores", só aparece ao editar.
        className={areValuesHidden ? "not-focus:[-webkit-text-security:disc]" : undefined}
      />
      <FieldHint>{control.hint}</FieldHint>
    </Field>
  );
}

export function TextPremise({
  label,
  value,
  maxLength,
  onChange,
}: {
  label: string;
  value: string;
  maxLength: number;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <TextInput
        id={id}
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

/** Pílulas de escolha: uma só ou, com `onToggle` acumulando, várias. */
export function ChoicePremise({
  label,
  control,
  selectedIds = control.selectedIds,
  onToggle,
}: {
  label: string;
  control: ChoiceControl;
  selectedIds?: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-14 font-bold">{label}</span>
      <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
        {control.options.map((option) => {
          const isSelected = selectedIds.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggle(option.id)}
              className={toggleChipClass(isSelected)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
