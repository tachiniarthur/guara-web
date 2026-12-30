"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import {
  OnboardingIntro,
  OnboardingShell,
  OnboardingSteps,
  stepFrame,
} from "@/components/layout/onboarding-shell";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { WarningBlock } from "@/components/ui/warning-block";
import {
  LeaveOnboardingLink,
  useLeaveOnboarding,
} from "@/features/onboarding/components/leave-onboarding";
import { BillingToggle } from "@/features/planos/components/billing-toggle";
import { PlanOptions } from "@/features/planos/components/plan-options";
import {
  useActivatePlan,
  usePlansScreen,
  type BillingPeriod,
  type PlanId,
} from "@/features/planos/plans-screen";
import { prototypePlans } from "@/features/planos/prototype";
import { useMe } from "@/lib/account-api";
import { getErrorMessage } from "@/lib/api";
import { useSession } from "@/lib/session";

/**
 * Onboarding 1 · Plano. Todo plano é pago; enquanto não há pagamento, o ambiente de teste da API
 * ativa o plano na hora. No protótipo, só avança.
 */
export function PlanStep() {
  const router = useRouter();
  const { live, refresh } = useSession();
  const { data, isError } = usePlansScreen({ enabled: live });
  const activate = useActivatePlan();
  const me = useMe({ enabled: live });
  const leave = useLeaveOnboarding();
  const [chosenId, setChosenId] = useState<PlanId | null>(null);
  // O anual vem escolhido (é o que tem desconto); a pessoa pode trocar para o mensal.
  const [period, setPeriod] = useState<BillingPeriod>("annual");
  const isLoading = live && !data;
  // Carregando: a forma dos cards, com os textos escondidos.
  const { plans, annualDiscountLabel } = live && data ? data : prototypePlans();
  const selectedId = chosenId ?? plans.find((plan) => plan.isFeatured)?.id ?? null;

  // O CPF vem antes do plano: quem chegou aqui sem ele (URL digitada) volta para informá-lo.
  const isMissingCpf = live && me.isSuccess && !me.data.cpfMasked;
  useEffect(() => {
    if (isMissingCpf) router.replace("/onboarding/cpf");
  }, [isMissingCpf, router]);

  function subscribe(planId: PlanId) {
    setChosenId(planId);
    if (!live) return router.push("/onboarding/bancos");
    activate.mutate(
      { planId, billingPeriod: period },
      {
        // O plano já vem na resposta: avança na hora e atualiza a sessão por trás.
        onSuccess: () => {
          router.push("/onboarding/bancos");
          void refresh();
        },
      },
    );
  }

  return (
    <OnboardingShell
      {...stepFrame}
      className="lg:gap-5"
      mobileTop={<MobileHeader onBack={() => void leave()} />}
    >
      <LeaveOnboardingLink className="max-md:hidden" />
      <OnboardingSteps current={1} />
      <OnboardingIntro title="Escolha seu plano">
        Todos têm o Guará, seu assistente de IA. No anual, {annualDiscountLabel}. Troque ou cancele
        quando quiser, em Meu perfil.
      </OnboardingIntro>
      {isLoading && isError ? (
        <ErrorBlock />
      ) : (
        <>
          {isLoading && <LoadingStatus />}
          <BillingToggle value={period} discountLabel={annualDiscountLabel} onChange={setPeriod} />
          {activate.error && (
            <WarningBlock icon="alert-triangle">{getErrorMessage(activate.error)}</WarningBlock>
          )}
          <Skeleton active={isLoading}>
            <PlanOptions
              plans={plans}
              period={period}
              selectedId={selectedId}
              isBusy={activate.isPending}
              onSelect={setChosenId}
              onSubscribe={subscribe}
            />
          </Skeleton>
        </>
      )}
    </OnboardingShell>
  );
}
