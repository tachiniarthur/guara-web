import * as z from "zod";

import { apiDownload, apiRequest, type ApiPath } from "./api";

/*
 * Arquivos gerados pela API (relatórios e a cópia dos dados da conta): o pedido entra numa fila, o
 * andamento é consultado e o arquivo pronto é baixado.
 */

const EXPORTS_PATH = "/v1/reports/exports";
/** Intervalo entre as consultas enquanto o arquivo é gerado. */
export const EXPORT_POLLING_INTERVAL = 2_000;
/** Tempo para o navegador começar o download antes de soltar o endereço do arquivo. */
const REVOKE_DELAY = 1_000;
/** Depois disso, o arquivo demorou demais para esperar com a tela aberta. */
const MAX_WAIT = 3 * 60_000;

const fileExportSchema = z.object({
  id: z.uuid(),
  status: z.enum(["queued", "processing", "ready", "failed", "expired"]),
  format: z.string(),
  fileName: z.string().nullable(),
  error: z.string().nullable(),
});
export type FileExport = z.infer<typeof fileExportSchema>;

export const isExportInProgress = (item: FileExport | undefined): boolean =>
  item?.status === "queued" || item?.status === "processing";

export function requestFileExport(body: Record<string, string>): Promise<FileExport> {
  return apiRequest(EXPORTS_PATH, fileExportSchema, { method: "POST", body });
}

export function fetchFileExport(id: string, signal?: AbortSignal): Promise<FileExport> {
  const path: ApiPath = `${EXPORTS_PATH}/${id}`;
  return apiRequest(path, fileExportSchema, { signal });
}

/** Espera o arquivo ficar pronto; recusa com a mensagem da API se a geração falhar. */
export async function waitForFileExport(requested: FileExport): Promise<FileExport> {
  const deadline = Date.now() + MAX_WAIT;
  let item = requested;
  while (isExportInProgress(item) && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, EXPORT_POLLING_INTERVAL));
    item = await fetchFileExport(item.id);
  }
  if (item.status !== "ready") throw new Error(item.error ?? `Exportação parou em ${item.status}`);
  return item;
}

/** Baixa o arquivo pronto (o navegador salva com o nome que a API deu). */
export async function downloadFileExport(item: FileExport): Promise<void> {
  const { blob, fileName } = await apiDownload(`${EXPORTS_PATH}/${item.id}/download`);
  saveFile(blob, fileName ?? item.fileName ?? `guara.${item.format}`);
}

function saveFile(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY);
}
