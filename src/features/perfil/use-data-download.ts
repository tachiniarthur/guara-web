import { useMutation } from "@tanstack/react-query";

import { downloadFileExport, requestFileExport, waitForFileExport } from "@/lib/file-exports";

/** Pede a cópia completa dos dados da conta (LGPD), espera ficar pronta e baixa o arquivo. */
export function useDataDownload() {
  return useMutation({
    mutationFn: async () => {
      const requested = await requestFileExport({ type: "full_export", format: "json" });
      await downloadFileExport(await waitForFileExport(requested));
    },
  });
}
