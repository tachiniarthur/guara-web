import { AmountInput, TextInput } from "@/components/ui/form";
import { FormSection, LabeledField } from "@/components/ui/form-sections";
import { PillToggle } from "@/components/ui/pill-toggle";
import { todayInSaoPaulo } from "@/lib/format";

import type { BelongingFields } from "../belonging-input";
import type { BelongingKind } from "../belongings-screen";

const KIND_TEXTS: Record<BelongingKind, { noun: string; title: string; example: string }> = {
  real_estate: { noun: "o imóvel", title: "O imóvel", example: "Ex.: Apartamento" },
  vehicle: { noun: "o veículo", title: "O veículo", example: "Ex.: Carro" },
};

const SITUATIONS: { value: BelongingFields["situation"]; label: string }[] = [
  { value: "paid_off", label: "Quitado" },
  { value: "financed", label: "Financiado" },
];

/** Os campos de um bem (nome, valor, data e financiamento), em seções do formulário. */
export function BelongingFormFields({
  kind,
  fields,
  onChange,
  idPrefix,
}: {
  kind: BelongingKind;
  fields: BelongingFields;
  onChange: (changes: Partial<BelongingFields>) => void;
  idPrefix: string;
}) {
  const { noun, title, example } = KIND_TEXTS[kind];
  return (
    <>
      <FormSection title={title}>
        <LabeledField
          id={`${idPrefix}-nome`}
          label="Nome"
          hint="Como ele vai aparecer na sua lista de bens"
        >
          <TextInput
            id={`${idPrefix}-nome`}
            maxLength={120}
            placeholder={example}
            value={fields.name}
            onChange={(event) => onChange({ name: event.target.value })}
          />
        </LabeledField>
      </FormSection>
      <FormSection title="Valor">
        <div className="contents @tab:grid @tab:grid-cols-2 @tab:items-start @tab:gap-3.5 @desk:flex @desk:flex-col @desk:items-stretch @desk:gap-4">
          <LabeledField
            id={`${idPrefix}-valor`}
            label="Valor estimado"
            hint={`Quanto você acha que ${noun} vale hoje. Pode ser uma estimativa.`}
          >
            <AmountInput
              id={`${idPrefix}-valor`}
              placeholder="0,00"
              value={fields.value}
              onChange={(event) => onChange({ value: event.target.value })}
              className="h-16 rounded-tile text-28"
            />
          </LabeledField>
          <LabeledField id={`${idPrefix}-data`} label="Data da estimativa">
            <TextInput
              id={`${idPrefix}-data`}
              type="date"
              max={todayInSaoPaulo()}
              value={fields.valueDate}
              onChange={(event) => onChange({ valueDate: event.target.value })}
            />
          </LabeledField>
        </div>
      </FormSection>
      <FormSection title="Financiamento">
        <LabeledField label="Situação">
          <PillToggle
            label="Situação"
            value={fields.situation}
            onChange={(situation) => onChange({ situation })}
            options={SITUATIONS}
            className="flex self-stretch"
            itemClassName="flex-1"
          />
        </LabeledField>
        {fields.situation === "financed" && (
          <LabeledField
            id={`${idPrefix}-saldo`}
            label="Saldo devedor"
            hint="O que falta pagar, como está no extrato do financiamento"
          >
            <AmountInput
              id={`${idPrefix}-saldo`}
              placeholder="0,00"
              value={fields.debt}
              onChange={(event) => onChange({ debt: event.target.value })}
            />
          </LabeledField>
        )}
      </FormSection>
    </>
  );
}
