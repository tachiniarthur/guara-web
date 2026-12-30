"use client";

import Link from "next/link";
import { useState } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Panel } from "@/components/ui/panel";
import { getErrorMessage } from "@/lib/api";
import { useSession } from "@/lib/session";

import {
  useChangeBillingPeriod,
  usePlansScreen,
  type BillingPeriod,
  type PlanOffer,
  type PlansScreenData,
} from "../plans-screen";
import { prototypePlans } from "../prototype";
import { BillingPanel } from "./billing-panel";
import { BillingToggle } from "./billing-toggle";
import { ChangePlanDialog } from "./change-plan-dialog";
import { PlanCard } from "./plan-card";
import { PlanComparison } from "./plan-comparison";
import { UsagePanel } from "./usage-panel";

/** Planos: o uso e a cobrança do plano atual, e a troca para outro. */
export function PlansScreen() {
  const { live } = useSession();
  const { data, isError } = usePlansScreen({ enabled: live });
  const [prototypePeriod, setPrototypePeriod] = useState<BillingPeriod>("monthly");
  const isLoading = live && !data;
  // Carregando: a forma da tela, com os textos escondidos.
  const screen = live && data ? data : prototypePlans(prototypePeriod);

  return (
    <Page
      padding="detail"
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Planos" back="/perfil" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Meu perfil", href: "/perfil" }, { label: "Planos" }]}
      />
      <DetailHeader title="Planos" subtitle={isLoading ? undefined : screen.subtitle} />
      {isLoading && isError ? (
        <Panel className="p-5">
          <ErrorBlock />
        </Panel>
      ) : (
        <>
          {isLoading && <LoadingStatus />}
          <Skeleton active={isLoading}>
            <PlansContent screen={screen} onPrototypeSwitch={setPrototypePeriod} />
          </Skeleton>
        </>
      )}
    </Page>
  );
}

function PlansContent({
  screen,
  onPrototypeSwitch,
}: {
  screen: PlansScreenData;
  onPrototypeSwitch: (period: BillingPeriod) => void;
}) {
  const { live } = useSession();
  const switchPeriod = useChangeBillingPeriod();
  /** Período em que os preços aparecem; começa no contratado. */
  const [chosenPeriod, setChosenPeriod] = useState<BillingPeriod | null>(null);
  const [chosenPlan, setChosenPlan] = useState<PlanOffer | null>(null);
  const { current, plans, comparison } = screen;
  const period = chosenPeriod ?? current?.billingPeriod ?? "monthly";
  const upgradeNote = `A mudança vale na hora. Ao subir de plano, você paga só a diferença proporcional${current?.nextChargeLabel ? ` até ${current.nextChargeLabel}` : ""}.`;
  const downgradeNote = "Ao descer, o plano atual vale até o fim do período pago.";

  function handleSwitch() {
    if (!current) return;
    const { otherPeriod } = current.billing;
    // Os preços voltam a acompanhar o período contratado.
    const showContracted = () => setChosenPeriod(null);
    if (live) return switchPeriod.mutate(otherPeriod, { onSuccess: showContracted });
    onPrototypeSwitch(otherPeriod);
    showContracted();
  }

  const toggle = (
    <BillingToggle
      value={period}
      discountLabel={screen.annualDiscountLabel}
      onChange={setChosenPeriod}
    />
  );
  const billing = current && {
    billing: current.billing,
    isSwitching: switchPeriod.isPending,
    failure: switchPeriod.error && getErrorMessage(switchPeriod.error),
    onSwitch: handleSwitch,
  };
  const cardProps = (plan: PlanOffer) => ({
    plan,
    period,
    onChoose: () => setChosenPlan(plan),
  });

  return (
    <>
      <div className="flex flex-col gap-4 @tab:hidden">
        {current && <UsagePanel plan={current} />}
        {billing && (
          <BillingPanel
            {...billing}
            note="Ao trocar de período, o valor novo vale a partir da próxima cobrança."
          />
        )}
        {toggle}
        {currentFirst(plans).map((plan) => (
          <PlanCard key={plan.id} {...cardProps(plan)} />
        ))}
        <p className="m-0 text-13 leading-[1.55] text-caption">{`${upgradeNote} ${downgradeNote}`}</p>
        <CancelLink className="justify-center" />
      </div>

      <div className="hidden flex-col gap-5 @tab:flex @desk:hidden">
        {current && billing && (
          <div className="grid grid-cols-2 items-stretch gap-4">
            <UsagePanel plan={current} />
            <BillingPanel {...billing} note={upgradeNote} />
          </div>
        )}
        {toggle}
        <div className="grid grid-cols-3 items-stretch gap-3.5">
          {plans.map((plan) => (
            <PlanCard key={plan.id} isCompact {...cardProps(plan)} />
          ))}
        </div>
        <PlanComparison plans={plans} comparison={comparison} className="p-5.5" />
        <CancelLink className="justify-end" />
      </div>

      <div className="hidden flex-col gap-6 @desk:flex">
        {toggle}
        <div className="grid grid-cols-3 items-stretch gap-5">
          {plans.map((plan) => (
            <PlanCard key={plan.id} isCompact {...cardProps(plan)} />
          ))}
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-stretch gap-5">
          <div className="flex min-w-0 flex-col gap-5">
            {current && <UsagePanel plan={current} />}
            {billing && (
              <BillingPanel
                {...billing}
                className="grow p-5"
                note={`${upgradeNote} ${downgradeNote}`}
              >
                <div aria-hidden="true" className="grow" />
                <CancelLink />
              </BillingPanel>
            )}
          </div>
          <PlanComparison plans={plans} comparison={comparison} className="p-6" />
        </div>
      </div>

      {chosenPlan && (
        <ChangePlanDialog plan={chosenPlan} period={period} onClose={() => setChosenPlan(null)} />
      )}
    </>
  );
}

/** No celular o plano atual vem primeiro, depois os maiores e por fim os menores. */
function currentFirst(plans: PlanOffer[]): PlanOffer[] {
  const index = plans.findIndex((plan) => plan.isCurrent);
  if (index < 0) return plans;
  return [...plans.slice(index), ...plans.slice(0, index).reverse()];
}

/** "Cancelar assinatura" só no protótipo: ainda não há como cancelar por aqui. */
function CancelLink({ className }: { className?: string }) {
  const { live } = useSession();
  if (live) return null;
  return (
    <div className={className ? `flex items-center ${className}` : "flex items-center"}>
      <Link
        href="/perfil"
        className="flex min-h-6 items-center text-14 font-bold whitespace-nowrap text-sand underline underline-offset-3"
      >
        Cancelar assinatura
      </Link>
    </div>
  );
}
