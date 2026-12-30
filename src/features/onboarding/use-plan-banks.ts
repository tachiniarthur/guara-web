import { useMyPlan } from "@/lib/account-api";
import { useSession } from "@/lib/session";

export type PlanBanks = { planName: string; limit: number };

/** O plano de exemplo do protótipo. */
const PROTOTYPE_PLAN: PlanBanks = { planName: "Plus", limit: 4 };

/** Quantos bancos o plano deixa conectar; `null` enquanto carrega ou sem plano em vigor. */
export function usePlanBanks(): PlanBanks | null {
  const { live } = useSession();
  const { data } = useMyPlan({ enabled: live });
  if (!live) return PROTOTYPE_PLAN;
  if (!data?.plan) return null;
  return { planName: data.plan.name, limit: data.plan.limits.bankConnections };
}
