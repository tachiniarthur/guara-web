"use client";

import Link from "next/link";
import { Suspense } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock, StateBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Panel } from "@/components/ui/panel";
import { useSession } from "@/features/acesso/session";

import { PLACEHOLDER_POSITIONS } from "../investments-placeholders";
import { usePositionsScreen, type PositionsScreenData } from "../positions-screen";
import { HoldingsBrowser } from "./holdings-browser";
import { HoldingsSummary } from "./holdings-summary";
import { RiskDialog } from "./risk-dialog";

/** Todas as posições da carteira, com busca, agrupamento, ordenação e ajuste de risco. */
export function PositionsOverviewScreen() {
  const { live } = useSession();
  const { data, error } = usePositionsScreen({ enabled: live });
  const hasFailed = !live || error !== null;
  return (
    <>
      <Page
        padding="detail"
        className="gap-4 @tab:gap-5 @desk:gap-6"
        header={<MobileHeader title="Posições" back="/investimentos" balanced />}
      >
        {!hasFailed && !data && <LoadingStatus />}
        <Breadcrumb
          className="hidden flex-wrap @tab:flex"
          items={[{ label: "Investimentos", href: "/investimentos" }, { label: "Posições" }]}
        />
        <DetailHeader
          title="Todas as posições"
          subtitle={data && `${data.countLabel} · ${data.total.formatted} · ${data.updatedLabel}`}
          actions={
            <ButtonLink href="/investimentos/novo" variant="secondary" size="sm">
              <Icon name="plus" size={18} />
              <span>Adicionar</span>
            </ButtonLink>
          }
        />
        <PositionsContent data={data} hasFailed={hasFailed} />
      </Page>
      <Suspense>
        <RiskDialog positions={data?.classes.flatMap((group) => group.positions) ?? []} />
      </Suspense>
    </>
  );
}

function PositionsContent({
  data,
  hasFailed,
}: {
  data: PositionsScreenData | undefined;
  hasFailed: boolean;
}) {
  if (hasFailed) {
    return (
      <Panel className="p-5.5 @desk:p-6">
        <ErrorBlock />
      </Panel>
    );
  }
  if (data?.count === 0) return <NoPositions />;
  const { countLabel, updatedLabel, unvaluedNote } = data ?? PLACEHOLDER_POSITIONS;
  return (
    <Skeleton active={!data}>
      <div className="flex items-center gap-2.5 @tab:hidden">
        <span className="grow text-14 text-mist">
          {countLabel} · {updatedLabel}
        </span>
        <Link
          href="/investimentos/novo"
          className="flex min-h-6 items-center gap-1 text-14 font-bold whitespace-nowrap text-sand underline underline-offset-3"
        >
          Adicionar
          <Icon name="plus" size={16} />
        </Link>
      </div>
      {unvaluedNote && <p className="m-0 text-13 text-caption @desk:hidden">{unvaluedNote}</p>}
      <HoldingsSummary data={data ?? PLACEHOLDER_POSITIONS} />
      <HoldingsBrowser data={data ?? PLACEHOLDER_POSITIONS} />
      <p className="m-0 text-13 leading-[1.55] text-caption @desk:hidden">
        Toque no selo de risco para ajustar. Preço médio aparece só quando foi informado.
      </p>
    </Skeleton>
  );
}

function NoPositions() {
  return (
    <Panel className="p-5.5 @desk:p-6">
      <StateBlock
        icon="trending-up"
        title="Nenhuma posição ainda"
        action={
          <ButtonLink href="/investimentos/novo" variant="forest" size="md" className="text-15">
            <span>Adicionar investimento</span>
          </ButtonLink>
        }
      >
        Conecte a corretora pelo Open Finance ou cadastre seus investimentos à mão.
      </StateBlock>
    </Panel>
  );
}
