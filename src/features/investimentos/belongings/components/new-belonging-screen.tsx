"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SaveActions } from "@/components/ui/form-sections";
import { Note } from "@/components/ui/note";
import { getErrorMessage } from "@/lib/api";
import { todayInSaoPaulo } from "@/lib/format";

import {
  createBelongingFields,
  readBelongingFields,
  readPreviewAmounts,
  type BelongingFields,
} from "../belonging-input";
import { EMPTY_PREVIEW } from "../belonging-placeholders";
import { useBelongingPreview, useCreateBelonging, type BelongingKind } from "../belongings-screen";
import { BelongingFormFields } from "./belonging-form-fields";
import { NetWorthPreview } from "./net-worth-preview";

const KIND_TEXTS: Record<BelongingKind, { label: string; plural: string }> = {
  real_estate: { label: "Imóvel", plural: "imóveis" },
  vehicle: { label: "Veículo", plural: "veículos" },
};

/** Cadastro de imóvel ou veículo: tudo informado pela pessoa (sem consulta a tabelas de preço). */
export function NewBelongingScreen({ kind }: { kind: BelongingKind }) {
  const router = useRouter();
  const create = useCreateBelonging(kind);
  const [fields, setFields] = useState(createBelongingFields);
  const [invalidText, setInvalidText] = useState<string | null>(null);
  const preview = useBelongingPreview(readPreviewAmounts(fields));
  const updateFields = (changes: Partial<BelongingFields>) => setFields({ ...fields, ...changes });

  function save() {
    const result = readBelongingFields(fields, todayInSaoPaulo());
    if ("error" in result) return setInvalidText(result.error);
    setInvalidText(null);
    create.mutate(result.input, {
      onSuccess: ({ id }) => router.replace(`/investimentos/bens/${id}`),
    });
  }

  const { label, plural } = KIND_TEXTS[kind];
  const title = `Cadastrar ${label.toLowerCase()}`;
  const errorText = invalidText ?? (create.error ? getErrorMessage(create.error) : null);
  const note = (
    <Note icon="info-lg" tone="info">
      O Guará não busca o valor de {plural} automaticamente. O valor é sempre o que você informar;
      atualize quando quiser.
    </Note>
  );
  return (
    <Page
      padding="form"
      zoom={1.2}
      paddingClassName="pt-2 pb-30 lg:pb-12"
      className="gap-4.5 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title={title} back="/investimentos/novo" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[
          { label: "Investimentos", href: "/investimentos" },
          { label: "Adicionar investimento", href: "/investimentos/novo" },
          { label },
        ]}
      />
      <DetailHeader title={title} />
      <div className="flex flex-col gap-4.5 @tab:gap-5 @desk:grid @desk:grid-cols-3 @desk:items-stretch">
        <BelongingFormFields kind={kind} fields={fields} onChange={updateFields} idPrefix={kind} />
      </div>
      <NetWorthPreview preview={preview.data ?? EMPTY_PREVIEW}>
        <div className="hidden @tab:contents">{note}</div>
      </NetWorthPreview>
      <div className="contents @tab:hidden">{note}</div>
      {errorText && (
        <Note icon="alert-triangle" tone="warning">
          {errorText}
        </Note>
      )}
      <SaveActions
        label={`Salvar ${label.toLowerCase()}`}
        onSave={save}
        pending={create.isPending}
        cancelHref="/investimentos"
        backHref="/investimentos/novo"
      />
    </Page>
  );
}
