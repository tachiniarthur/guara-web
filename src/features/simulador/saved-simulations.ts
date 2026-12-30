import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { z } from "zod";

import { apiRequest } from "@/lib/api";
import { zSavedSimulationsScreenDtoOutput } from "@/lib/api-contract/zod.gen";
import { apiQuery, invalidateApi } from "@/lib/api-query";
import { useSavedSimulations, type SavedSimulation } from "@/stores/saved-simulations";

import type { GoalSimulation, SpendingCutSimulation } from "./simulator-screen";

/** Corpo de `POST /v1/simulations`, já montado pela API. */
export type SaveRequest =
  GoalSimulation["save"]["request"] | NonNullable<SpendingCutSimulation["save"]["request"]>;

const SIMULATIONS_PATH = "/v1/simulations";
const SAVED_PATH = "/v1/screens/simulator/saved";

/** As simulações da conta. */
export function useAccountSimulations({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(SAVED_PATH, zSavedSimulationsScreenDtoOutput, { enabled }));
}

export function useSaveSimulation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (request: SaveRequest) =>
      apiRequest(SIMULATIONS_PATH, z.unknown(), { method: "POST", body: request }),
    onSuccess: () => invalidateApi(client, SIMULATIONS_PATH),
  });
}

export function useDeleteSimulation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest(`${SIMULATIONS_PATH}/${id}`, z.unknown(), { method: "DELETE" }),
    onSettled: () => invalidateApi(client, SIMULATIONS_PATH),
  });
}

const subscribeNothing = () => () => {};
const NO_SIMULATIONS: SavedSimulation[] = [];

/** As salvas só neste navegador; vazia no servidor e na hidratação, que não têm acesso a elas. */
export function useBrowserSimulations(): SavedSimulation[] {
  const items = useSavedSimulations((state) => state.items);
  const isMounted = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
  return isMounted ? items : NO_SIMULATIONS;
}
