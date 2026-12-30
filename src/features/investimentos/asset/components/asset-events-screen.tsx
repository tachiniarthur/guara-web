"use client";

import { notFound } from "next/navigation";

import { Panel, PanelHeader } from "@/components/ui/panel";
import { StatTile } from "@/components/ui/stat-tile";
import { isPlanLimitError } from "@/lib/api";

import { PLACEHOLDER_MARKET } from "../asset-placeholders";
import { useAsset, type AssetMarket } from "../asset-screen";
import { AssetSubpage } from "./asset-subpage";
import { MarketPlanNote } from "./market-unavailable";

/** Proventos dos últimos 12 meses e eventos corporativos do ativo. */
export function AssetEventsScreen({ id }: { id: string }) {
  const { position, hasFailed, hasMarketPage, market, marketError } = useAsset(id);
  // Sem cotação (CDB, ativo dos EUA) não há proventos para listar.
  if (hasMarketPage === false) notFound();

  const isOutOfPlan = isPlanLimitError(marketError);
  const shown = market ?? PLACEHOLDER_MARKET;
  return (
    <AssetSubpage
      id={id}
      name={position?.name}
      mobileTitle="Proventos e eventos"
      crumb="Proventos e eventos"
      heading="Proventos e eventos"
      subtitle={`${position?.name ?? "Ativo"} · últimos 12 meses`}
      isLoading={!market && !isOutOfPlan}
      hasFailed={hasFailed || (marketError !== null && !isOutOfPlan)}
    >
      {isOutOfPlan ? (
        <MarketPlanNote />
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 @tab:grid-cols-2 @desk:gap-5">
          <DividendListPanel dividends={shown.dividends} emptyNote={shown.dividendsNote} />
          <CorporateEventsPanel events={shown.corporateEvents} />
        </div>
      )}
    </AssetSubpage>
  );
}

const titleClassName = "text-17 tracking-normal @desk:text-19";

function DividendListPanel({
  dividends,
  emptyNote,
}: {
  dividends: AssetMarket["dividends"];
  emptyNote: string;
}) {
  return (
    <Panel className="p-4.5 @desk:p-5.5">
      <PanelHeader
        title="Proventos"
        subtitle={dividends && `${dividends.countLabel} · ${dividends.perShare} por cota`}
        titleClassName={titleClassName}
      />
      {dividends && (
        <div className="grid grid-cols-2 gap-2.5">
          <StatTile label="Por cota, 12 meses" value={dividends.perShare} />
          <StatTile label="Dividend yield" value={dividends.yieldLabel} />
        </div>
      )}
      {dividends && dividends.items.length > 0 ? (
        <ul className="m-0 flex list-none flex-col p-0">
          {dividends.items.map(({ label, value, detail }, index) => (
            <li
              // Dois pagamentos do mesmo tipo podem ter as mesmas datas.
              key={`${detail}-${index}`}
              className="grid grid-cols-[1fr_auto] items-center gap-2.5 border-b border-line py-[0.6875rem] text-14"
            >
              <span className="flex flex-col leading-[1.3]">
                <strong>{label}</strong>
                <span className="text-12 text-caption">{detail}</span>
              </span>
              <span className="font-bold whitespace-nowrap tabular-nums">{value}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 text-14 text-mist">{emptyNote}</p>
      )}
      <p className="m-0 text-13 leading-[1.55] text-caption">
        Valores por cota, informados pela fonte de dados. O quanto você recebeu depende da
        quantidade que tinha na data com.
      </p>
    </Panel>
  );
}

function CorporateEventsPanel({ events }: { events: AssetMarket["corporateEvents"] }) {
  return (
    <Panel className="p-4.5 @desk:p-5.5">
      <PanelHeader
        title="Eventos corporativos"
        subtitle="Desdobramentos, grupamentos e bonificações"
        titleClassName={titleClassName}
      />
      {events.length > 0 ? (
        <ul className="m-0 flex list-none flex-col p-0">
          {events.map(({ label, description, dateLabel, factorLabel }, index) => (
            <li
              key={`${dateLabel}-${index}`}
              className="grid grid-cols-[5.75rem_1fr_auto] items-center gap-2.5 border-b border-line py-[0.6875rem] text-14"
            >
              <span className="text-mist tabular-nums">{dateLabel}</span>
              <span className="flex flex-col leading-[1.3]">
                <strong>{label}</strong>
                {description && <span className="text-12 text-caption">{description}</span>}
              </span>
              <span className="font-bold whitespace-nowrap tabular-nums">{factorLabel}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 text-14 text-mist">Nenhum evento corporativo informado.</p>
      )}
    </Panel>
  );
}
