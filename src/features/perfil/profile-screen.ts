import { useQuery } from "@tanstack/react-query";

import type { ProfileScreenDtoOutput } from "@/lib/api-contract/types.gen";
import { zProfileScreenDtoOutput } from "@/lib/api-contract/zod.gen";
import { apiQuery } from "@/lib/api-query";

export type ProfileScreenData = ProfileScreenDtoOutput;
export type ProfileAccount = ProfileScreenData["account"];
export type ProfileBanks = ProfileScreenData["banks"];
export type BankConnection = ProfileBanks["connections"][number];

/** Meu perfil numa chamada: os dados da conta, o perfil de investidor e os bancos conectados. */
export function useProfileScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery("/v1/screens/profile", zProfileScreenDtoOutput, { enabled }));
}
