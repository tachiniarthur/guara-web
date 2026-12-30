"use client";

import Link from "next/link";
import { useState } from "react";

import { SignOutDialog } from "@/components/layout/account-actions";
import { CheckboxRow } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { panelLinkClass } from "@/components/ui/panel";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

import { PROTOTYPE_DEVICES } from "../prototype";
import { useDataDownload } from "../use-data-download";
import type { SettingsDraft } from "../use-settings-draft";
import { DataDownloadStatus } from "./data-download-status";

const actionClass = cn(panelLinkClass, "cursor-pointer self-start border-none bg-transparent p-0");

/** Senha, sessões, cópia dos dados e exclusão da conta. */
export function SecuritySection({ draft }: { draft: SettingsDraft }) {
  const { live } = useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  return (
    <div className="flex flex-col gap-2.5">
      {/* Biometria e lista de aparelhos ainda não existem na API: só no protótipo. */}
      {!live && (
        <>
          <CheckboxRow
            id="biometria"
            label="Entrar com biometria"
            description="Face ID ou digital"
            isSwitch
            checked={draft.device.biometrics}
            onCheckedChange={(biometrics) => draft.editDevice({ biometrics })}
          />
          <SignedInDevices />
        </>
      )}
      <div className="flex flex-col gap-1">
        <Link href="/perfil/senha" className={panelLinkClass}>
          Criar ou trocar a senha de acesso
          <Icon name="chevron-right" size={16} />
        </Link>
        <button type="button" className={actionClass} onClick={() => setIsSigningOut(true)}>
          Sair de todos os aparelhos
          <Icon name="chevron-right" size={16} />
        </button>
        <DownloadDataButton isEnabled={live} />
        <Link
          href="/perfil/excluir-conta"
          className="flex min-h-8 items-center text-14 font-bold text-urucum underline"
        >
          Excluir conta
        </Link>
      </div>
      <SignOutDialog everywhere open={isSigningOut} onClose={() => setIsSigningOut(false)} />
    </div>
  );
}

function DownloadDataButton({ isEnabled }: { isEnabled: boolean }) {
  const download = useDataDownload();
  return (
    <>
      <button
        type="button"
        className={actionClass}
        disabled={!isEnabled || download.isPending}
        onClick={() => download.mutate()}
      >
        {download.isPending ? "Preparando o arquivo…" : "Baixar meus dados (LGPD)"}
        <Icon name="chevron-right" size={16} />
      </button>
      <DataDownloadStatus isDone={download.isSuccess} error={download.error} />
    </>
  );
}

function SignedInDevices() {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-12 font-bold tracking-[.06em] text-caption uppercase">
        Aparelhos com acesso
      </span>
      <ul className="m-0 list-none p-0">
        {PROTOTYPE_DEVICES.map((device) => (
          <li key={device.id} className="flex items-center gap-3 border-b border-line py-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[0.625rem] bg-shade text-mist">
              <Icon name={device.icon} size={18} />
            </span>
            <span className="flex min-w-0 grow flex-col leading-[1.35]">
              <span className="font-medium">{device.name}</span>
              <span className="text-13 text-caption">{device.detail}</span>
            </span>
            <span
              className={cn(
                "text-13 whitespace-nowrap",
                device.isCurrent ? "text-folha" : "text-caption",
              )}
            >
              {device.lastSeen}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
