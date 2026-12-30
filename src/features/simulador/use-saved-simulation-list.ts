import { useEffect, useEffectEvent, useRef, useState } from "react";

import { useSession } from "@/features/acesso/session";
import { getErrorMessage, isPlanLimitError } from "@/lib/api";
import { useSavedSimulations, type SavedSimulation } from "@/stores/saved-simulations";

import { PROTOTYPE_SAVED } from "./prototype";
import {
  useAccountSimulations,
  useBrowserSimulations,
  useDeleteSimulation,
} from "./saved-simulations";

/** Tempo do "Desfazer": a exclusão na conta só vai depois dele. */
export const UNDO_MS = 10_000;

/** As simulações salvas e a exclusão com "Desfazer". */
export function useSavedSimulationList() {
  const { live } = useSession();
  const browserItems = useBrowserSimulations();
  const account = useAccountSimulations({ enabled: live });
  const removeFromBrowser = useSavedSimulations((state) => state.remove);
  const addToBrowser = useSavedSimulations((state) => state.add);
  const { mutateAsync: deleteFromAccount } = useDeleteSimulation();
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [lastRemoved, setLastRemoved] = useState<SavedSimulation | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const pendingDeletes = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const otherItems = live ? (account.data?.data ?? []) : PROTOTYPE_SAVED;
  const items = [...browserItems, ...otherItems].filter((item) => !hiddenIds.includes(item.id));
  const isInBrowser = (item: SavedSimulation) => browserItems.some(({ id }) => id === item.id);
  const show = (id: string) => setHiddenIds((ids) => ids.filter((hidden) => hidden !== id));

  function deleteNow(id: string) {
    pendingDeletes.current.delete(id);
    setLastRemoved((current) => (current?.id === id ? null : current));
    deleteFromAccount(id).catch((error: unknown) => {
      // Continua na conta: volta para a lista com o motivo.
      show(id);
      setDeleteError(getErrorMessage(error, "Tente de novo em instantes."));
    });
  }

  // Saindo da tela, o que esperava o "Desfazer" é excluído na hora.
  const flushDeletes = useEffectEvent(() => {
    for (const [id, timer] of pendingDeletes.current) {
      clearTimeout(timer);
      // Sem tela para avisar: se falhar, ela continua na lista na próxima visita.
      deleteFromAccount(id).catch(() => undefined);
    }
    pendingDeletes.current.clear();
  });
  useEffect(() => () => flushDeletes(), []);

  function remove(item: SavedSimulation) {
    setDeleteError(null);
    setLastRemoved(item);
    if (isInBrowser(item)) return removeFromBrowser(item.id);
    setHiddenIds((ids) => [...ids, item.id]);
    if (live) {
      pendingDeletes.current.set(
        item.id,
        setTimeout(() => deleteNow(item.id), UNDO_MS),
      );
    }
  }

  function undoRemove() {
    if (!lastRemoved) return;
    if (hiddenIds.includes(lastRemoved.id)) {
      clearTimeout(pendingDeletes.current.get(lastRemoved.id));
      pendingDeletes.current.delete(lastRemoved.id);
      show(lastRemoved.id);
    } else {
      addToBrowser(lastRemoved);
    }
    setLastRemoved(null);
  }

  const isOutsidePlan = isPlanLimitError(account.error);
  return {
    items,
    isPending: live && account.isPending,
    /** O plano não guarda simulações na conta; as deste navegador continuam aparecendo. */
    isOutsidePlan,
    hasFailed: account.isError && !account.data && !isOutsidePlan,
    lastRemoved,
    deleteError,
    remove,
    undoRemove,
  };
}
