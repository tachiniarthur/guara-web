"use client";

import { useSearchParams } from "next/navigation";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { StatusToast } from "@/components/states/status-toast";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { MobileActionBar } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";
import { getErrorMessage } from "@/lib/api";
import { useSession } from "@/lib/session";

import { useSettingsDraft, type SettingsDraft } from "../use-settings-draft";
import { AppearanceSection } from "./appearance-section";
import { NotificationsSection } from "./notifications-section";
import { SectionRow } from "./section-row";
import { SecuritySection } from "./security-section";

/**
 * No protótipo, `?aparelho=desligado` mostra as notificações desligadas no aparelho. Precisa de um
 * `Suspense` em volta.
 */
export function SettingsFromAddress() {
  const { live } = useSession();
  const isDeviceOff = useSearchParams().get("aparelho") === "desligado" && !live;
  return <SettingsScreen isDeviceOff={isDeviceOff} />;
}

/**
 * Configurações: avisos, aparência e segurança. As mudanças ficam num rascunho e só valem ao tocar
 * em "Salvar alterações" ("Descartar" volta ao que estava salvo).
 */
export function SettingsScreen({ isDeviceOff = false }: { isDeviceOff?: boolean }) {
  const { live } = useSession();
  const draft = useSettingsDraft();

  return (
    <Page
      padding="form"
      zoom={isDeviceOff ? undefined : 1.2}
      paddingClassName="pb-30 lg:pb-8"
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Configurações" back="/" />}
    >
      <Breadcrumb className="hidden flex-wrap @tab:flex" items={[{ label: "Configurações" }]} />
      <header className="hidden flex-wrap items-end justify-between gap-4 @tab:flex">
        <div className="flex flex-col gap-1">
          <h1 className="m-0 font-display text-28 leading-[1.15] font-extrabold tracking-[-0.01em] @desk:text-32">
            Configurações
          </h1>
          <p role="status" className="m-0 min-h-5 text-14 text-mist">
            {draft.isDirty ? "Você tem alterações que ainda não foram salvas." : "Tudo salvo."}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <DiscardButton draft={draft} size="md" className="text-15" />
          <SaveButton draft={draft} size="md" className="text-15" />
        </div>
      </header>
      {draft.saveError && (
        <Note icon="alert-triangle" tone="warning">
          {getErrorMessage(draft.saveError, "Não deu para salvar agora. Tente de novo.")}
        </Note>
      )}

      <SectionRow
        title="Notificações"
        description="Por onde os avisos chegam e quais você quer receber."
      >
        <NotificationsSection draft={draft} isDeviceOff={isDeviceOff} />
      </SectionRow>
      <SectionRow
        title="Aparência e acessibilidade"
        description="Tamanho do texto, animações e valores escondidos ao abrir o app."
      >
        <AppearanceSection draft={draft} />
      </SectionRow>
      <SectionRow
        title="Segurança e privacidade"
        description={
          live
            ? "Como você entra e os seus dados."
            : "Como você entra, os aparelhos com acesso e os seus dados."
        }
      >
        <SecuritySection draft={draft} />
      </SectionRow>

      <MobileActionBar>
        <DiscardButton draft={draft} size="xl" className="text-16" />
        <SaveButton draft={draft} size="xl" className="min-w-0 grow text-16" />
      </MobileActionBar>

      {draft.savedAt !== null && (
        <StatusToast
          key={draft.savedAt}
          tone="neutral"
          icon="check"
          title="Configurações salvas"
          position="bottom"
        >
          As mudanças já valem em todo o app.
        </StatusToast>
      )}
    </Page>
  );
}

type DraftButtonProps = { draft: SettingsDraft; size: "md" | "xl"; className: string };

function DiscardButton({ draft, size, className }: DraftButtonProps) {
  return (
    <Button
      variant="ghost"
      size={size}
      className={className}
      disabled={!draft.isDirty || draft.isSaving}
      onClick={draft.discard}
    >
      <span>Descartar</span>
    </Button>
  );
}

function SaveButton({ draft, size, className }: DraftButtonProps) {
  return (
    <Button
      variant="primary"
      size={size}
      className={className}
      disabled={!draft.isDirty || draft.isSaving}
      onClick={draft.save}
    >
      <Icon name="check" size={18} />
      <span>{draft.isSaving ? "Salvando…" : "Salvar alterações"}</span>
    </Button>
  );
}
