import type { ComponentProps, ReactNode } from "react";

import { Field, FieldLabel, TextInput } from "@/components/ui/form";
import { formatCpf, onlyDigits } from "@/lib/cpf";
import { formatPhone, nationalDigits } from "@/lib/phone";

import { FieldError } from "./field-error";

type MaskedFieldProps = Omit<ComponentProps<"input">, "id" | "value" | "onChange"> & {
  id: string;
  label: string;
  error?: string | null;
  hint?: ReactNode;
  /** Só os dígitos (todos, ou os que já foram digitados), sem máscara. */
  value: string;
  onValueChange: (digits: string) => void;
};

/** Campo de CPF: põe a máscara ao digitar ("529.982.247-25") e entrega só os dígitos. */
export function CpfField(props: MaskedFieldProps) {
  return (
    <MaskedField
      inputMode="numeric"
      autoComplete="off"
      placeholder="000.000.000-00"
      format={formatCpf}
      parse={(text) => onlyDigits(text).slice(0, 11)}
      {...props}
    />
  );
}

/** Campo de celular com DDD: põe a máscara ao digitar ("(11) 98765-4321") e entrega só os dígitos. */
export function PhoneField(props: MaskedFieldProps) {
  return (
    <MaskedField
      type="tel"
      inputMode="tel"
      autoComplete="tel-national"
      placeholder="(00) 00000-0000"
      format={formatPhone}
      parse={nationalDigits}
      {...props}
    />
  );
}

function MaskedField({
  id,
  label,
  error,
  hint,
  value,
  onValueChange,
  format,
  parse,
  ...props
}: MaskedFieldProps & {
  format: (digits: string) => string;
  parse: (text: string) => string;
}) {
  const errorId = `${id}-erro`;
  const hintId = `${id}-dica`;
  const describedBy = error ? errorId : hint ? hintId : undefined;
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <TextInput
        id={id}
        value={format(value)}
        onChange={(event) => onValueChange(parse(event.target.value))}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={error ? "border-urucum" : undefined}
        {...props}
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
      {!error && hint && (
        <span id={hintId} className="text-13 text-caption">
          {hint}
        </span>
      )}
    </Field>
  );
}
