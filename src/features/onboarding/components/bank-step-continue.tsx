"use client";

import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useOnboardingBanks } from "@/stores/onboarding-banks";

import { usePlanBanks } from "../use-plan-banks";

/**
 * "Continuar" da etapa de bancos: travado sem nenhum banco (é obrigatório conectar pelo menos um:
 * ele confirma o CPF da conta) e enquanto houver mais bancos conectados do que o plano deixa.
 */
export function BankStepContinue({ className }: { className?: string }) {
  const count = useOnboardingBanks((state) => state.connected.length);
  const plan = usePlanBanks();
  const isOverLimit = plan !== null && count > plan.limit;

  if (isOverLimit || count === 0) {
    return (
      <span
        aria-disabled="true"
        className={cn(
          "flex h-13 cursor-not-allowed items-center justify-center rounded-full bg-shade px-4.5 text-15 font-bold text-caption",
          className,
        )}
      >
        Continuar
      </span>
    );
  }
  return (
    <ButtonLink href="/onboarding/perfil/1" variant="primary" size="xl" className={className}>
      <span>Continuar</span>
    </ButtonLink>
  );
}
