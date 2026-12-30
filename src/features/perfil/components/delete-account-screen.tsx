"use client";

import { useState } from "react";

import { DetailHeader, Page } from "@/components/layout/page";
import { MobileHeader } from "@/components/layout/mobile-header";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button, ButtonLink } from "@/components/ui/button";
import { CheckboxRow, MobileActionBar, TextInput } from "@/components/ui/form";
import { LabeledField } from "@/components/ui/form-sections";
import { Icon } from "@/components/ui/icon";
import { IconRowList, type IconRow } from "@/components/ui/icon-row-list";
import { Note } from "@/components/ui/note";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { getErrorMessage } from "@/lib/api";

import { useDeleteAccount } from "../use-delete-account";
import { DownloadDataPanel } from "./download-data-panel";

/** A palavra que a pessoa digita para mostrar que quer mesmo apagar a conta. */
const CONFIRMATION_WORD = "EXCLUIR";

const ERASED: IconRow[] = [
  {
    icon: "user",
    title: "Seu perfil e preferências",
    text: "Nome, e-mail, perfil de investidor e avisos",
  },
  {
    icon: "wallet",
    title: "Seus dados financeiros",
    text: "Lançamentos, carteira, bens, tetos, metas e simulações",
  },
  { icon: "chat", title: "Conversas com o Guará", text: "Inclusive arquivos enviados no chat" },
  {
    icon: "bank",
    title: "Autorizações dos bancos conectados",
    text: "Revogadas no Open Finance, também nos bancos",
  },
  { icon: "tag", title: "Assinatura do plano", text: "Cancelada; não há nova cobrança" },
];

/** Excluir conta: o que some, a cópia dos dados e a confirmação que destrava o botão. */
export function DeleteAccountScreen() {
  const [typedWord, setTypedWord] = useState("");
  const [hasUnderstood, setHasUnderstood] = useState(false);
  const deletion = useDeleteAccount();
  const isConfirmed = typedWord.trim().toUpperCase() === CONFIRMATION_WORD && hasUnderstood;
  // Depois de apagar, a tela ainda espera sair da conta: continua travada.
  const isDeleting = deletion.isPending || deletion.isSuccess;

  const deleteButton = (size: "md" | "xl", className: string) => (
    <Button
      variant="danger"
      size={size}
      className={className}
      disabled={!isConfirmed || isDeleting}
      onClick={() => deletion.mutate()}
    >
      <Icon name="trash" size={18} />
      <span>{isDeleting ? "Excluindo…" : "Excluir conta"}</span>
    </Button>
  );

  return (
    <Page
      padding="form"
      zoom={1.4}
      paddingClassName="pt-2 pb-30 lg:pb-12"
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Excluir conta" back="/configuracoes" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Configurações", href: "/configuracoes" }, { label: "Excluir conta" }]}
      />
      <DetailHeader
        title="Excluir conta"
        subtitle="Seus dados são apagados e as conexões com os bancos são revogadas"
      />
      <div className="flex flex-col gap-4 @tab:gap-5 @desk:grid @desk:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] @desk:items-stretch">
        <Panel className="p-5.5">
          <PanelHeader
            title="O que será apagado"
            subtitle="Em até 30 dias, salvo o que a lei obriga a guardar"
            titleClassName="text-19 tracking-normal"
          />
          <IconRowList items={ERASED} iconClassName="bg-urucum-bg text-urucum" />
        </Panel>
        <div className="flex flex-col gap-4 @tab:grid @tab:grid-cols-2 @tab:items-stretch @desk:flex @desk:min-w-0 @desk:flex-col @desk:gap-5">
          <DownloadDataPanel />
          <Panel className="p-5.5 @desk:grow">
            <PanelHeader title="Confirmar" titleClassName="text-19 tracking-normal" />
            <LabeledField
              id="excluir-confirmacao"
              label={`Digite ${CONFIRMATION_WORD} para confirmar`}
            >
              <TextInput
                id="excluir-confirmacao"
                placeholder={CONFIRMATION_WORD}
                autoComplete="off"
                value={typedWord}
                onChange={(event) => setTypedWord(event.target.value)}
              />
            </LabeledField>
            <CheckboxRow
              id="excluir-entendi"
              label="Entendi que não dá para desfazer"
              labelClassName="font-bold"
              checked={hasUnderstood}
              onCheckedChange={setHasUnderstood}
            />
          </Panel>
        </div>
      </div>
      {deletion.error && (
        <Note icon="alert-triangle" tone="warning">
          {getErrorMessage(deletion.error, "Não deu para excluir a conta agora. Tente de novo.")}
        </Note>
      )}
      <div className="hidden flex-wrap items-center justify-end gap-2.5 @tab:flex">
        <ButtonLink href="/configuracoes" variant="ghost" className="text-15">
          <span>Cancelar</span>
        </ButtonLink>
        {deleteButton("md", "text-15")}
      </div>
      <MobileActionBar className="items-center">
        <ButtonLink href="/configuracoes" variant="ghost" size="xl">
          <span>Cancelar</span>
        </ButtonLink>
        {deleteButton("xl", "grow")}
      </MobileActionBar>
    </Page>
  );
}
