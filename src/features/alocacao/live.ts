"use client";

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

import type { AssetClass } from "@/lib/asset-classes";
import { apiQuery } from "@/lib/api-query";
import { apiPercent } from "@/lib/live-format";

export const ASSET_CLASSES = [
  "fixed_income",
  "equities",
  "real_estate",
  "alternatives",
] as const satisfies AssetClass[];

export const PROFILE_KINDS = ["conservative", "moderate", "aggressive"] as const;
export type ProfileKind = (typeof PROFILE_KINDS)[number];

export const InvestorProfileSchema = z.object({
  profile: z
    .object({
      profile: z.enum(PROFILE_KINDS),
      label: z.string(),
      targetAllocation: z.array(
        z.object({ assetClass: z.enum(ASSET_CLASSES), label: z.string(), targetPct: apiPercent }),
      ),
      createdAt: z.string(),
    })
    .loose()
    .nullable(),
});
export type InvestorProfileResponse = z.infer<typeof InvestorProfileSchema>;

/** O perfil que vale hoje (`null` se nunca respondeu o questionário). */
export function useCurrentProfile({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery(apiQuery("/v1/investor-profile", InvestorProfileSchema, { enabled }));
}
