import { Field, FieldHint, FieldLabel, SelectInput, TextInput } from "@/components/ui/form";

import { FIXED_INCOME_KINDS, type FixedIncomeFields as Fields } from "../investment-input";

/** Renda fixa: tipo, nome, valor aplicado e valor de hoje (sem cotação, a pessoa informa). */
export function FixedIncomeFields({
  fields,
  onChange,
}: {
  fields: Fields;
  onChange: (changes: Partial<Fields>) => void;
}) {
  return (
    <>
      <div className="grid grid-cols-1 items-start gap-3.5 @tab:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="investimento-rf-tipo">Tipo</FieldLabel>
          <SelectInput
            id="investimento-rf-tipo"
            value={fields.kind}
            onChange={(event) => {
              const kind = FIXED_INCOME_KINDS.find(({ value }) => value === event.target.value);
              if (kind) onChange({ kind: kind.value });
            }}
          >
            {FIXED_INCOME_KINDS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field>
          <FieldLabel htmlFor="investimento-rf-nome">Nome</FieldLabel>
          <TextInput
            id="investimento-rf-nome"
            value={fields.name}
            maxLength={120}
            onChange={(event) => onChange({ name: event.target.value })}
            placeholder="Ex.: CDB Banco X 110% do CDI"
          />
        </Field>
      </div>
      <div className="grid grid-cols-1 items-start gap-3.5 @tab:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="investimento-rf-aplicado">Valor aplicado</FieldLabel>
          <TextInput
            id="investimento-rf-aplicado"
            value={fields.applied}
            onChange={(event) => onChange({ applied: event.target.value })}
            inputMode="decimal"
            placeholder="R$ 0,00"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="investimento-rf-atual">Valor hoje (opcional)</FieldLabel>
          <TextInput
            id="investimento-rf-atual"
            value={fields.current}
            onChange={(event) => onChange({ current: event.target.value })}
            inputMode="decimal"
            placeholder="R$ 0,00"
            aria-describedby="investimento-rf-atual-dica"
          />
          <FieldHint id="investimento-rf-atual-dica">
            Como aparece no extrato do banco. Sem ele, vale o aplicado.
          </FieldHint>
        </Field>
      </div>
    </>
  );
}
