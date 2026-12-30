import { useQuery } from "@tanstack/react-query";

import type {
  AllocationProfilesScreenDtoOutput,
  AllocationScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zAllocationProfilesScreenDtoOutput,
  zAllocationScreenDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiQuery } from "@/lib/api-query";

/** A carteira nas quatro classes, contra o alvo do perfil (também na tela Investimentos). */
export type AllocationView = AllocationScreenDtoOutput;
export type AllocationClass = AllocationView["classes"][number];
export type AllocationProfiles = AllocationProfilesScreenDtoOutput;
export type ProfileTarget = AllocationProfiles["profiles"][number];
/** O que as barras de uma classe comparam: a carteira de hoje e o alvo. */
export type ClassComparison = ProfileTarget["classes"][number];

const ALLOCATION_SCREEN_PATH = "/v1/screens/investments/allocation";

export function useAllocationScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(ALLOCATION_SCREEN_PATH, zAllocationScreenDtoOutput, { enabled }));
}

/** Os perfis do questionário, cada um com a carteira-alvo dele. */
export function useAllocationProfiles({ enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery(`${ALLOCATION_SCREEN_PATH}/profiles`, zAllocationProfilesScreenDtoOutput, { enabled }),
  );
}
