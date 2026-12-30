"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { useState } from "react";

import { DetailGrid } from "@/components/ui/detail-list";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader, panelLinkClass } from "@/components/ui/panel";
import { StatTile } from "@/components/ui/stat-tile";
import { isPlanLimitError } from "@/lib/api";
import { cn } from "@/lib/utils";

import { directionTextClass } from "../../components/position-parts";
import { positionHref } from "../../position-href";
import { PLACEHOLDER_MARKET, PLACEHOLDER_POSITION } from "../asset-placeholders";
import {
  useAsset,
  usePriceHistory,
  type AssetMarket,
  type AssetPosition,
  type PriceHistory,
} from "../asset-screen";
import { DEFAULT_HISTORY_RANGE } from "../history-ranges";
import { AssetSubpage } from "./asset-subpage";
import { ChangeText } from "./change-text";
import { MarketPlanNote } from "./market-unavailable";
import { PriceChart, QuoteHeader } from "./price-chart";

/** Gráfico completo do ativo: fechamento por período, com a linha do preço médio. */
export function AssetChartScreen({ id }: { id: string }) {
  const { position, hasFailed, hasMarketPage, market, marketError } = useAsset(id);
  // Sem cotação (CDB, ativo dos EUA) não há histórico.
  if (hasMarketPage === false) notFound();

  const isOutOfPlan = isPlanLimitError(marketError);
  return (
    <AssetSubpage
      id={id}
      name={position?.name}
      mobileTitle="Gráfico"
      crumb="Gráfico"
      heading={`Gráfico de ${position?.name ?? "Ativo"}`}
      subtitle={position?.description}
      isLoading={!isOutOfPlan && (!position || !market)}
      hasFailed={hasFailed || (marketError !== null && !isOutOfPlan)}
    >
      {isOutOfPlan ? (
        <MarketPlanNote />
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 @desk:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @desk:gap-5">
          <ChartPanel
            id={id}
            isEnabled={hasMarketPage === true}
            market={market ?? PLACEHOLDER_MARKET}
            averagePrice={position?.averagePriceBrl ?? null}
          />
          <div className="flex min-w-0 flex-col gap-4">
            <PositionSummaryPanel position={position ?? PLACEHOLDER_POSITION} />
            <p className="m-0 text-13 leading-[1.55] text-caption">
              Fechamento diário da fonte de mercado. A comparação com o Ibovespa dia a dia e o
              histórico ajustado por proventos entram aqui quando a fonte de dados trouxer.
            </p>
          </div>
        </div>
      )}
    </AssetSubpage>
  );
}

function ChartPanel({
  id,
  isEnabled,
  market,
  averagePrice,
}: {
  id: string;
  isEnabled: boolean;
  market: AssetMarket;
  averagePrice: AssetPosition["averagePriceBrl"];
}) {
  const [range, setRange] = useState(DEFAULT_HISTORY_RANGE);
  const { data: history, isLoadingError } = usePriceHistory(id, range, { enabled: isEnabled });
  return (
    <Panel className="p-4.5 @desk:p-6">
      <QuoteHeader
        market={market}
        range={range}
        onRangeChange={setRange}
        priceClassName="text-30"
      />
      <PriceChart
        history={history}
        hasFailed={isLoadingError}
        averagePrice={averagePrice}
        isLarge
      />
      {history?.stats && <PeriodStats stats={history.stats} />}
    </Panel>
  );
}

/** Variação (com o CDI do mesmo período), máxima e mínima. */
function PeriodStats({
  stats: { change, cdiLabel, highest, lowest },
}: {
  stats: NonNullable<PriceHistory["stats"]>;
}) {
  return (
    <div className="grid grid-cols-3 items-stretch gap-2">
      <StatTile
        label="No período"
        value={change.formatted}
        valueClassName={cn("text-16", directionTextClass(change.direction))}
        hint={cdiLabel}
      />
      <StatTile label="Máxima" value={highest.formatted} valueClassName="text-16" />
      <StatTile label="Mínima" value={lowest.formatted} valueClassName="text-16" />
    </div>
  );
}

function PositionSummaryPanel({ position }: { position: AssetPosition }) {
  return (
    <Panel className="p-4.5 @desk:p-6">
      <PanelHeader title="Sua posição" titleClassName="text-17 tracking-normal" />
      <DetailGrid
        items={[
          { label: "Quantidade", value: position.quantity },
          { label: "Preço médio", value: position.averagePrice },
          { label: "Valor", value: position.value.formatted },
          { label: "Rentabilidade", value: <ChangeText change={position.returnRate} /> },
        ]}
      />
      <div className="flex justify-end">
        <Link href={`${positionHref(position.id)}/detalhes`} className={panelLinkClass}>
          Mais detalhes
          <Icon name="chevron-right" size={16} />
        </Link>
      </div>
    </Panel>
  );
}
