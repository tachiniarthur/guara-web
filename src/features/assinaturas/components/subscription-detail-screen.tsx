"use client";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock, StateBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { GuaraTip } from "@/components/ui/guara-tip";
import { useSession } from "@/features/acesso/session";
import { isNotFoundError } from "@/lib/api";
import { isUuid } from "@/lib/uuid";

import { useSubscriptionDetail, type SubscriptionDetailData } from "../subscriptions-screen";
import {
  CancelPanel,
  ChargeHistoryPanel,
  PriceIncreasePanel,
  SubscriptionSummaryPanel,
  UsagePanel,
} from "./subscription-detail-panels";

/** Detalhe de uma assinatura, com os dados da API. */
export function SubscriptionDetailScreen({ id }: { id: string }) {
  const { live } = useSession();
  const { data, error } = useSubscriptionDetail(id, { enabled: live });
  if (data) return <SubscriptionDetail subscription={data} />;
  return (
    <Page
      padding="detail"
      className="gap-4"
      header={<MobileHeader title="Assinatura" back="/assinaturas" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Assinaturas", href: "/assinaturas" }, { label: "Assinatura" }]}
      />
      <SubscriptionNotice
        isMissing={live && (!isUuid(id) || isNotFoundError(error))}
        hasFailed={!live || error !== null}
      />
    </Page>
  );
}

/** Sem a assinatura na tela: não encontrada, falha ou carregando. */
function SubscriptionNotice({ isMissing, hasFailed }: { isMissing: boolean; hasFailed: boolean }) {
  if (isMissing) {
    return (
      <StateBlock
        icon="repeat-alt"
        title="Assinatura não encontrada"
        action={
          <ButtonLink href="/assinaturas" size="md">
            <span>Ver assinaturas</span>
          </ButtonLink>
        }
      >
        Ela pode ter sido marcada como “não é assinatura” ou ter parado de cobrar.
      </StateBlock>
    );
  }
  if (hasFailed) return <ErrorBlock />;
  return (
    <>
      <LoadingStatus />
      <p className="m-0 text-14 text-mist">Carregando a assinatura…</p>
    </>
  );
}

function SubscriptionDetail({ subscription }: { subscription: SubscriptionDetailData }) {
  const { name, detail, priceIncrease, tip } = subscription;
  const summary = <SubscriptionSummaryPanel subscription={subscription} />;
  const increase = priceIncrease && <PriceIncreasePanel increase={priceIncrease} />;
  return (
    <Page
      padding="detail"
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title={name} subtitle="Assinatura" back="/assinaturas" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Assinaturas", href: "/assinaturas" }, { label: name }]}
      />
      <DetailHeader title={name} subtitle={detail} />

      <div className="contents @tab:hidden">
        {summary}
        {increase}
        <SimulateCutTip text={tip} />
        <ChargeHistoryPanel subscription={subscription} />
        <UsagePanel />
        <CancelPanel subscription={subscription} />
      </div>

      <div className="hidden flex-col gap-5 @tab:flex @desk:hidden">
        {summary}
        <div className="grid grid-cols-2 items-stretch gap-4">
          <div className="flex min-w-0 flex-col gap-4">
            {increase}
            <UsagePanel className="grow" />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <SimulateCutTip text={tip} />
            <CancelPanel subscription={subscription} className="grow" />
          </div>
        </div>
        <ChargeHistoryPanel subscription={subscription} />
      </div>

      <div className="hidden flex-col gap-6 @desk:flex">
        <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-stretch gap-5">
          <div className="flex min-w-0 flex-col gap-4">
            {summary}
            <ChargeHistoryPanel subscription={subscription} isWide className="grow" />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            {increase}
            <UsagePanel />
            <CancelPanel subscription={subscription} className="grow" />
          </div>
        </div>
        <SimulateCutTip text={tip} />
      </div>
    </Page>
  );
}

function SimulateCutTip({ text }: { text: string }) {
  return (
    <GuaraTip
      named
      action={
        <ButtonLink href="/simulador/corte" variant="secondary" size="sm">
          <span>Simular corte</span>
        </ButtonLink>
      }
    >
      {text}
    </GuaraTip>
  );
}
