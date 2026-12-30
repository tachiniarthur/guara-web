"use client";

import Link from "next/link";
import { useState } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button, ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { panelLinkClass } from "@/components/ui/panel";
import { isPlanLimitError } from "@/lib/api";

import { positionHref } from "../../position-href";
import { PLACEHOLDER_MARKET, PLACEHOLDER_POSITION } from "../asset-placeholders";
import { useAsset, usePriceHistory, type AssetMarket, type AssetPosition } from "../asset-screen";
import { DEFAULT_HISTORY_RANGE } from "../history-ranges";
import { AssetDialogs, type AssetDialog } from "./asset-dialogs";
import { BalanceSheetPanel, DividendsPanel, PerformancePanel, QuotePanel } from "./market-panels";
import { MarketErrorPanel, MarketPlanNote } from "./market-unavailable";
import { PositionPanel } from "./position-panel";

/** Página do ativo: a posição e, se ele tem cotação, os dados de mercado. */
export function AssetOverviewScreen({ id }: { id: string }) {
  const { position, hasFailed, hasMarketPage, market, marketError } = useAsset(id);
  const [openDialog, setOpenDialog] = useState<AssetDialog>(null);

  const title = position?.name ?? "Ativo";
  const header = (
    <MobileHeader title={title} subtitle={position?.description} back="/investimentos" balanced />
  );
  if (hasFailed) {
    return (
      <Page padding="detail" header={header}>
        <ErrorBlock />
      </Page>
    );
  }

  // Sem saber ainda, a forma é a de um ativo com cotação, a mais comum.
  const showsMarket = hasMarketPage ?? true;
  const isMarketLoading = showsMarket && !market && !marketError;
  const shown = position ?? PLACEHOLDER_POSITION;
  const actions = <AssetActions position={shown} onOpen={setOpenDialog} />;
  return (
    <Page padding="detail" zoom={1.4} className="gap-4 @tab:gap-5 @desk:gap-6" header={header}>
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Investimentos", href: "/investimentos" }, { label: title }]}
      />
      {(!position || isMarketLoading) && <LoadingStatus />}
      <Skeleton active={!position}>
        <DetailHeader
          title={shown.name}
          subtitle={[shown.description, market?.sector].filter(Boolean).join(" · ")}
          actions={<div className="hidden @tab:block">{actions}</div>}
        />
        <div className="@tab:hidden">{actions}</div>
      </Skeleton>
      <div
        className={
          showsMarket
            ? "grid grid-cols-1 items-start gap-4 @tab:grid-cols-2 @desk:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] @desk:gap-5"
            : "grid grid-cols-1 gap-4 @tab:max-w-[36rem]"
        }
      >
        <div className="flex min-w-0 flex-col gap-4">
          <Skeleton active={!position}>
            <PositionColumn position={shown} />
          </Skeleton>
        </div>
        {showsMarket && (
          <div className="flex min-w-0 flex-col gap-4">
            <MarketColumn
              id={id}
              isEnabled={hasMarketPage === true}
              market={market}
              error={marketError}
            />
          </div>
        )}
      </div>
      {position && (
        <AssetDialogs position={position} open={openDialog} onClose={() => setOpenDialog(null)} />
      )}
    </Page>
  );
}

function AssetActions({
  position,
  onOpen,
}: {
  position: AssetPosition;
  onOpen: (dialog: AssetDialog) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <ButtonLink
        href={`/investimentos/posicoes?risco=${position.id}`}
        variant="secondary"
        size="sm"
        scroll={false}
      >
        <span>Ajustar risco</span>
      </ButtonLink>
      {/* Posição do Open Finance: a instituição manda os números; a próxima sincronização
          desfaria a correção. */}
      {position.isManual && (
        <>
          <Button variant="secondary" size="sm" onClick={() => onOpen("movement")}>
            <span>Registrar movimentação</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => onOpen("edit")}>
            <span>Corrigir</span>
          </Button>
          <Button variant="danger-outline" size="sm" onClick={() => onOpen("remove")}>
            <span>Remover</span>
          </Button>
        </>
      )}
    </div>
  );
}

function PositionColumn({ position }: { position: AssetPosition }) {
  return (
    <>
      <PositionPanel position={position} />
      <div className="flex justify-end">
        <Link href={`${positionHref(position.id)}/detalhes`} className={panelLinkClass}>
          Mais detalhes
          <Icon name="chevron-right" size={16} />
        </Link>
      </div>
      {!position.isManual && (
        <p className="m-0 text-13 leading-[1.55] text-caption">
          Os números desta posição vêm da instituição pelo Open Finance e são atualizados a cada
          sincronização.
        </p>
      )}
    </>
  );
}

function MarketColumn({
  id,
  isEnabled,
  market,
  error,
}: {
  id: string;
  /** Já se sabe que há cotação: dá para pedir o histórico. */
  isEnabled: boolean;
  market: AssetMarket | undefined;
  error: Error | null;
}) {
  const [range, setRange] = useState(DEFAULT_HISTORY_RANGE);
  const history = usePriceHistory(id, range, { enabled: isEnabled && error === null });
  if (isPlanLimitError(error)) return <MarketPlanNote />;
  if (error) return <MarketErrorPanel />;

  const { performance, balanceSheet, coverageNote } = market ?? PLACEHOLDER_MARKET;
  return (
    <Skeleton active={!market}>
      <QuotePanel
        market={market ?? PLACEHOLDER_MARKET}
        history={history.data}
        hasHistoryFailed={history.isLoadingError}
        range={range}
        onRangeChange={setRange}
        chartHref={`${positionHref(id)}/grafico`}
      />
      <DividendsPanel market={market ?? PLACEHOLDER_MARKET} href={`${positionHref(id)}/eventos`} />
      <PerformancePanel performance={performance} />
      {balanceSheet && <BalanceSheetPanel balanceSheet={balanceSheet} />}
      {coverageNote && <p className="m-0 text-13 leading-[1.55] text-caption">{coverageNote}</p>}
    </Skeleton>
  );
}
