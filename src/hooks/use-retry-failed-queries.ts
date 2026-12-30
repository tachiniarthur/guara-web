import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

/** Busca de novo só as consultas da tela aberta que falharam. */
export function useRetryFailedQueries(): () => void {
  const client = useQueryClient();
  return useCallback(() => {
    void client.refetchQueries({
      type: "active",
      predicate: (query) => query.state.status === "error",
    });
  }, [client]);
}
