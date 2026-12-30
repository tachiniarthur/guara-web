"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { StateBlock } from "@/components/states/state-block";
import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DetailList } from "@/components/ui/detail-list";
import { RadioCard } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Presence } from "@/components/ui/presence";
import { isExportInProgress, type FileExport } from "@/lib/file-exports";
import { getErrorMessage } from "@/lib/api";

import {
  EXPORT_REQUEST_ERROR,
  REPORT_EXPORT_FORMATS,
  useDownloadReportExport,
  useReportExport,
  useRequestReportExport,
  type ExportPeriod,
  type ReportExportFormat,
} from "../report-export";

/**
 * Diálogos de exportação abertos pelo endereço: escolher o formato (`?exportar`) e o andamento do
 * arquivo pedido (`?exportado=<id>`).
 */
export function ExportDialogs({ period }: { period: ExportPeriod }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const close = () => router.replace(pathname, { scroll: false });
  const exportId = params.get("exportado");
  const isOpen = params.has("exportar") || Boolean(exportId);
  return (
    <Presence show={isOpen}>
      {isOpen && <ExportDialog exportId={exportId} period={period} onClose={close} />}
    </Presence>
  );
}

function ExportDialog({
  exportId,
  period,
  onClose,
}: {
  exportId: string | null;
  period: ExportPeriod;
  onClose: () => void;
}) {
  if (exportId) return <StatusDialog exportId={exportId} onClose={onClose} />;
  if (!period.canExport) return <PlanDialog onClose={onClose} />;
  return <RequestDialog period={period} onClose={onClose} />;
}

/** Escolher o formato e pedir o arquivo. */
function RequestDialog({ period, onClose }: { period: ExportPeriod; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const [format, setFormat] = useState<ReportExportFormat>("pdf");
  const request = useRequestReportExport();
  const { range } = period;

  function submit() {
    if (!range) return;
    request.mutate(
      { format, range },
      {
        onSuccess: ({ id }) => router.replace(`${pathname}?exportado=${id}`, { scroll: false }),
      },
    );
  }

  return (
    <ConfirmDialog
      title="Exportar relatório"
      onClose={onClose}
      actions={
        <>
          <DismissLink label="Cancelar" />
          <Button
            variant="primary"
            className="text-15"
            disabled={request.isPending || !range}
            onClick={submit}
          >
            <Icon name="arrow-down-to" size={18} />
            <span>{request.isPending ? "Pedindo…" : "Gerar arquivo"}</span>
          </Button>
        </>
      }
    >
      <DetailList
        items={[
          { label: "Período", value: format === "pdf" ? "Este mês" : period.label },
          { label: "Bancos", value: "Todos os bancos conectados" },
        ]}
      />
      <fieldset aria-label="Formato" className="m-0 flex flex-col gap-2 border-none p-0">
        {REPORT_EXPORT_FORMATS.map((option) => (
          <RadioCard
            key={option.id}
            name="formato"
            value={option.id}
            title={option.label}
            description={option.detail}
            checked={format === option.id}
            onChange={() => setFormat(option.id)}
          />
        ))}
      </fieldset>
      {request.error && (
        <ErrorText>{getErrorMessage(request.error, EXPORT_REQUEST_ERROR)}</ErrorText>
      )}
    </ConfirmDialog>
  );
}

const STATUS_TEXT: Record<FileExport["status"], string> = {
  queued: "Na fila para gerar…",
  processing: "Gerando o arquivo…",
  ready: "Pronto para baixar.",
  failed: "Não deu para gerar o arquivo.",
  expired: "O arquivo venceu (fica 7 dias). Peça de novo.",
};

/** O andamento do arquivo pedido e o download quando fica pronto. */
function StatusDialog({ exportId, onClose }: { exportId: string; onClose: () => void }) {
  const { data: item, isPending, isFetching } = useReportExport(exportId);
  const download = useDownloadReportExport();
  const isReady = item?.status === "ready";
  const isWaiting = isExportInProgress(item) || (isPending && isFetching);
  return (
    <ConfirmDialog
      title={isReady ? "Relatório pronto" : "Exportar relatório"}
      onClose={onClose}
      actions={
        <>
          <DismissLink label="Fechar" />
          <Button
            variant="primary"
            className="text-15"
            disabled={!isReady || download.isPending}
            onClick={() => item && download.mutate(item)}
          >
            <Icon name="arrow-down-to" size={18} />
            <span>Baixar</span>
          </Button>
        </>
      }
    >
      <div className="flex items-center gap-3 rounded-tile border border-line-strong bg-shade px-3.5 py-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-folha-bg text-folha"
        >
          <Icon name={isReady ? "check" : "file-doc"} size={20} />
        </span>
        <span className="flex min-w-0 flex-col leading-[1.3]">
          <strong className="text-14">{item?.fileName ?? "Arquivo do relatório"}</strong>
          <span role="status" className="text-12 text-caption">
            {getStatusText(item, isWaiting)}
          </span>
        </span>
      </div>
      {isWaiting && (
        <p className="m-0 text-13 leading-[1.55] text-mist">
          Pode fechar esta janela: quando ficar pronto, o aviso chega nas notificações.
        </p>
      )}
      {download.error && <ErrorText>Não deu para baixar. Tente de novo.</ErrorText>}
    </ConfirmDialog>
  );
}

function getStatusText(item: FileExport | undefined, isWaiting: boolean): string {
  if (item) return item.error ?? STATUS_TEXT[item.status];
  return isWaiting ? "Consultando…" : "Não deu para consultar o pedido.";
}

function PlanDialog({ onClose }: { onClose: () => void }) {
  return (
    <ConfirmDialog
      title="Exportar relatório"
      onClose={onClose}
      actions={
        <>
          <DismissLink label="Fechar" />
          <ButtonLink href="/perfil/planos" variant="primary" className="text-15">
            <span>Ver planos</span>
          </ButtonLink>
        </>
      }
    >
      <StateBlock icon="lock" title="Exportar faz parte de outro plano">
        Com ele, dá para baixar os gastos do mês em PDF e os lançamentos em CSV.
      </StateBlock>
    </ConfirmDialog>
  );
}

function DismissLink({ label }: { label: string }) {
  const pathname = usePathname();
  return (
    <ButtonLink href={pathname} replace scroll={false} variant="ghost" className="text-15">
      <span>{label}</span>
    </ButtonLink>
  );
}

function ErrorText({ children }: { children: string }) {
  return (
    <p role="alert" className="m-0 text-14 text-urucum">
      {children}
    </p>
  );
}
