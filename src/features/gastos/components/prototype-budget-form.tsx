"use client";

import { useState } from "react";

import { UserEmail } from "@/components/layout/user-text";
import { ButtonLink } from "@/components/ui/button";
import { CheckboxRow, Legend, TextInput } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";

import { prototypeBudgetPreview } from "../budgets-prototype";
import {
  BudgetCategoryFields,
  BudgetFormLayout,
  BudgetLimitField,
  type BudgetFormCopy,
} from "./budget-form-layout";

const CATEGORY = { id: "alimentacao", name: "Alimentação" };
const WARNINGS = ["R$ 500,00", "R$ 700,00"];

/**
 * O formulário de teto do design, com dados de exemplo e sem salvar. Tem o que a API ainda não
 * guarda: avisos escolhidos antes do teto e por onde avisar.
 */
export function PrototypeBudgetForm({
  copy,
  submitLabel,
}: {
  copy: BudgetFormCopy;
  submitLabel: string;
}) {
  const [limit, setLimit] = useState("R$ 1.000,00");
  const submitLink = (size: "md" | "xl") => (
    <ButtonLink href="/alertas" variant="primary" size={size} block={size === "xl"}>
      <Icon name="check" size={18} />
      <span>{submitLabel}</span>
    </ButtonLink>
  );
  return (
    <BudgetFormLayout
      copy={copy}
      fields={
        <>
          <BudgetCategoryFields
            categories={[CATEGORY]}
            categoryId={CATEGORY.id}
            onChange={() => undefined}
          />
          <BudgetLimitField
            value={limit}
            averageHint={prototypeBudgetPreview.averageHint}
            onChange={setLimit}
          />
          <WarningFields />
        </>
      }
      extraFields={<ChannelFields />}
      previewState={{ preview: prototypeBudgetPreview, hasFailed: false, emptyText: "" }}
      actions={
        <>
          <ButtonLink href="/alertas" variant="ghost" size="md" className="hover:bg-transparent">
            <span>Cancelar</span>
          </ButtonLink>
          {submitLink("md")}
        </>
      }
      mobileAction={submitLink("xl")}
    />
  );
}

function WarningFields() {
  return (
    <fieldset className="m-0 flex flex-col gap-2.5 border-none p-0">
      <Legend>
        Avisos antes do teto <span className="font-normal text-caption">(opcional)</span>
      </Legend>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {WARNINGS.map((amount, index) => (
          <li key={amount} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-7.5 shrink-0 items-center justify-center rounded-full border border-line-strong text-13 font-bold text-mist"
            >
              {index + 1}
            </span>
            <label htmlFor={`aviso-${index + 1}`} className="sr-only">
              Aviso {index + 1}, valor
            </label>
            <TextInput
              id={`aviso-${index + 1}`}
              inputMode="decimal"
              defaultValue={amount}
              className="h-12 tabular-nums"
            />
            <IconButton icon="trash" label={`Remover aviso ${index + 1}`} variant="ghost" />
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="flex h-12 items-center justify-center gap-2 rounded-full border border-dashed border-line-strong bg-transparent text-14 font-bold"
      >
        <Icon name="plus" size={18} />
        Adicionar aviso
      </button>
    </fieldset>
  );
}

function ChannelFields() {
  return (
    <fieldset className="m-0 flex flex-col gap-1 border-none p-0 @tab:gap-0">
      <Legend>Onde avisar</Legend>
      <CheckboxRow id="teto-push" label="Notificação no celular" defaultChecked />
      <CheckboxRow id="teto-mail" label="E-mail" description={<UserEmail />} defaultChecked />
    </fieldset>
  );
}
