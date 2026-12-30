"use client";

import { AmountInput, CheckboxRow, TextInput } from "@/components/ui/form";
import { LabeledField } from "@/components/ui/form-sections";
import { PillToggle } from "@/components/ui/pill-toggle";
import { todayInSaoPaulo } from "@/lib/format";

import type { GoalFields } from "../goal-input";
import { useGoalPositionOptions } from "../goals-screen";

type GoalFieldsProps = {
  fields: GoalFields;
  onChange: (changes: Partial<GoalFields>) => void;
  idPrefix: string;
};

/** Nome, valor e data da meta. */
export function GoalBasicFields({ fields, onChange, idPrefix }: GoalFieldsProps) {
  return (
    <div className="contents @tab:grid @tab:grid-cols-2 @tab:items-start @tab:gap-3.5 @desk:gap-4">
      <LabeledField id={`${idPrefix}-nome`} label="Nome da meta">
        <TextInput
          id={`${idPrefix}-nome`}
          maxLength={80}
          placeholder="Ex.: Reserva de emergência"
          value={fields.name}
          onChange={(event) => onChange({ name: event.target.value })}
        />
      </LabeledField>
      <LabeledField
        id={`${idPrefix}-valor`}
        label="Quanto quer juntar"
        hint="O valor que você quer ter na data da meta."
      >
        <AmountInput
          id={`${idPrefix}-valor`}
          placeholder="0,00"
          value={fields.target}
          onChange={(event) => onChange({ target: event.target.value })}
          className="h-16 rounded-tile text-28"
        />
      </LabeledField>
      <LabeledField id={`${idPrefix}-data`} label="Até quando">
        <TextInput
          id={`${idPrefix}-data`}
          type="date"
          min={todayInSaoPaulo()}
          value={fields.targetDate}
          onChange={(event) => onChange({ targetDate: event.target.value })}
        />
      </LabeledField>
    </div>
  );
}

/** De onde vem o progresso: valor informado ou a soma de posições da carteira. */
export function GoalProgressFields({ fields, onChange, idPrefix }: GoalFieldsProps) {
  return (
    <>
      <LabeledField label="Como acompanhar">
        <PillToggle
          label="Como acompanhar"
          value={fields.source}
          onChange={(source) => onChange({ source })}
          options={[
            { value: "manual", label: "Valor que eu informo" },
            { value: "positions", label: "Posições da carteira" },
          ]}
          className="flex self-stretch"
          itemClassName="flex-1"
        />
      </LabeledField>
      {fields.source === "manual" ? (
        <LabeledField
          id={`${idPrefix}-guardado`}
          label="Já guardado"
          optional="opcional"
          hint="Quanto você já tem para esta meta. Atualize quando quiser."
        >
          <TextInput
            id={`${idPrefix}-guardado`}
            inputMode="decimal"
            placeholder="0,00"
            value={fields.currentAmount}
            onChange={(event) => onChange({ currentAmount: event.target.value })}
          />
        </LabeledField>
      ) : (
        <LabeledField
          label="Posições da meta"
          hint="O guardado é a soma do valor delas. Cada posição entra em uma meta só."
        >
          <PositionPicker
            selectedIds={fields.positionIds}
            onChange={(positionIds) => onChange({ positionIds })}
            idPrefix={idPrefix}
          />
        </LabeledField>
      )}
    </>
  );
}

function PositionPicker({
  selectedIds,
  onChange,
  idPrefix,
}: {
  selectedIds: string[];
  onChange: (positionIds: string[]) => void;
  idPrefix: string;
}) {
  const { data, error } = useGoalPositionOptions();
  if (error) return <PickerNote>Não deu para carregar as posições. Tente de novo.</PickerNote>;
  if (!data) return <PickerNote>Carregando as posições…</PickerNote>;
  if (data.data.length === 0) {
    return (
      <PickerNote>
        Você ainda não tem posições na carteira. Use &quot;Valor que eu informo&quot;.
      </PickerNote>
    );
  }

  function toggle(id: string) {
    const isSelected = selectedIds.includes(id);
    onChange(
      isSelected ? selectedIds.filter((selectedId) => selectedId !== id) : [...selectedIds, id],
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {data.data.map((position) => (
        <CheckboxRow
          key={position.id}
          id={`${idPrefix}-pos-${position.id}`}
          label={position.label}
          description={position.value.formatted}
          checked={selectedIds.includes(position.id)}
          onCheckedChange={() => toggle(position.id)}
          className="rounded-tile border border-line px-3.5"
        />
      ))}
    </div>
  );
}

function PickerNote({ children }: { children: React.ReactNode }) {
  return <span className="text-14 text-mist">{children}</span>;
}
