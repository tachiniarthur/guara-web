"use client";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { useSession } from "@/lib/session";

import { useDataDownload } from "../use-data-download";
import { DataDownloadStatus } from "./data-download-status";

/** "Antes de sair": a cópia dos dados, oferecida antes de apagar a conta. */
export function DownloadDataPanel() {
  const { live } = useSession();
  const download = useDataDownload();
  return (
    <Panel className="p-5.5">
      <PanelHeader title="Antes de sair" titleClassName="text-19 tracking-normal" />
      <p className="m-0 text-14 leading-[1.55] text-mist">
        Baixe uma cópia dos seus dados. O arquivo fica pronto em instantes e é salvo neste aparelho.
      </p>
      <Button
        variant="secondary"
        block
        className="text-15"
        disabled={!live || download.isPending}
        onClick={() => download.mutate()}
      >
        <Icon name="arrow-down-to" size={18} />
        <span>{download.isPending ? "Preparando o arquivo…" : "Baixar meus dados (LGPD)"}</span>
      </Button>
      <DataDownloadStatus isDone={download.isSuccess} error={download.error} />
    </Panel>
  );
}
