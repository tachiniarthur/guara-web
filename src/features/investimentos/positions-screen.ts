import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { apiRequest } from "@/lib/api";
import type {
  DuplicatesScreenDtoOutput,
  PositionsScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import { zDuplicatesScreenDtoOutput, zPositionsScreenDtoOutput } from "@/lib/api-contract/zod.gen";
import { apiQuery, invalidateApi, type ApiPath } from "@/lib/api-query";

import { INVESTMENTS_SCREEN_PATH, type PositionItem } from "./investments-screen";

export type PositionsScreenData = PositionsScreenDtoOutput;
export type DuplicatesScreenData = DuplicatesScreenDtoOutput;
export type DuplicatePair = DuplicatesScreenData["pairs"][number];
export type DuplicateSide = DuplicatePair["manual"];

export const POSITIONS_SCREEN_PATH: ApiPath = `${INVESTMENTS_SCREEN_PATH}/positions`;

/** Onde a carteira aparece também fora das rotas por tela. */
export const PORTFOLIO_PATHS: ApiPath[] = ["/v1/investments", "/v1/goals", "/v1/dashboard"];

const updatedPositionSchema = z.object({ id: z.string() });

/** A carteira inteira, por classe. */
export function usePositionsScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(POSITIONS_SCREEN_PATH, zPositionsScreenDtoOutput, { enabled }));
}

/** Corrige o risco de uma posição (vale só para a carteira da pessoa). */
export function useUpdateRisk(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (risk: PositionItem["risk"]) =>
      apiRequest(`/v1/investments/positions/${id}`, updatedPositionSchema, {
        method: "PATCH",
        body: { risk },
      }),
    onSuccess: () => invalidateApi(client, ...PORTFOLIO_PATHS),
  });
}

/**
 * Cadastros manuais iguais a uma posição do Open Finance. A pessoa escolhe excluir o manual ou
 * manter separados; até lá, os dois contam na carteira.
 */
export function useDuplicatesScreen({ enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery(`${INVESTMENTS_SCREEN_PATH}/duplicates`, zDuplicatesScreenDtoOutput, { enabled }),
  );
}

/** Excluir o cadastro manual (fica só o do Open Finance) ou manter os dois na carteira. */
export type DuplicateResolution = "remove" | "keep_separate";

export function useResolveDuplicate() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      manualId,
      resolution,
    }: {
      manualId: string;
      resolution: DuplicateResolution;
    }) => {
      const path: ApiPath = `/v1/investments/positions/${manualId}`;
      return resolution === "remove"
        ? apiRequest(path, z.undefined(), { method: "DELETE" })
        : apiRequest(`${path}/keep-separate`, z.undefined(), { method: "POST", body: {} });
    },
    onSuccess: () => invalidateApi(client, ...PORTFOLIO_PATHS),
  });
}
