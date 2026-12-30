import Link from "next/link";

import { DetailList } from "@/components/ui/detail-list";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader, panelLinkClass } from "@/components/ui/panel";
import { StatTile } from "@/components/ui/stat-tile";

import type { AssetMarket, HistoryRange, PriceHistory } from "../asset-screen";
import { PriceChart, QuoteHeader } from "./price-chart";

const titleClassName = "text-18 tracking-normal";

/** Cotação, variação do dia, faixa de 52 semanas e o histórico de fechamento. */
export function QuotePanel({
  market,
  history,
  hasHistoryFailed,
  range,
  onRangeChange,
  chartHref,
}: {
  market: AssetMarket;
  history: PriceHistory | undefined;
  hasHistoryFailed: boolean;
  range: HistoryRange;
  onRangeChange: (range: HistoryRange) => void;
  /** A tela do gráfico grande. */
  chartHref: string;
}) {
  return (
    <Panel className="p-5">
      <QuoteHeader
        market={market}
        range={range}
        onRangeChange={onRangeChange}
        priceClassName="text-26"
      />
      <PriceChart history={history} hasFailed={hasHistoryFailed} />
      <div className="flex justify-end">
        <Link href={chartHref} className={panelLinkClass}>
          Ver gráfico completo
          <Icon name="chevron-right" size={16} />
        </Link>
      </div>
      {market.week52 && <YearRange range={market.week52} />}
    </Panel>
  );
}

/** Onde a cotação de hoje está entre a mínima e a máxima de 52 semanas. */
function YearRange({
  range: { lowest, highest, positionPct },
}: {
  range: NonNullable<AssetMarket["week52"]>;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-13 text-mist">Faixa de 52 semanas</span>
      <div className="relative h-1.5 rounded-full bg-field">
        <span
          aria-hidden="true"
          className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-tucano"
          style={{ left: `${positionPct}%` }}
        />
      </div>
      <div className="flex justify-between text-13 tabular-nums">
        <span>
          <span className="text-caption">mín. </span>
          {lowest.formatted}
        </span>
        <span>
          <span className="text-caption">máx. </span>
          {highest.formatted}
        </span>
      </div>
    </div>
  );
}

/** Resumo dos proventos dos últimos 12 meses, com o link para a lista completa. */
export function DividendsPanel({ market, href }: { market: AssetMarket; href: string }) {
  const { dividends, corporateEvents, dividendsNote } = market;
  const hasList = dividends !== null && dividends.items.length + corporateEvents.length > 0;
  return (
    <Panel className="p-5">
      <PanelHeader
        title="Proventos"
        subtitle="Últimos 12 meses, por cota"
        titleClassName={titleClassName}
        action={
          hasList ? (
            <Link href={href} className={panelLinkClass}>
              Ver todos
            </Link>
          ) : undefined
        }
      />
      {dividends ? (
        <div className="grid grid-cols-2 gap-2.5">
          <StatTile label="Por cota" value={dividends.perShare} hint={dividends.countLabel} />
          <StatTile
            label="Dividend yield"
            value={dividends.yieldLabel}
            hint="sobre a cotação de hoje"
          />
        </div>
      ) : (
        <p className="m-0 text-14 text-mist">{dividendsNote}</p>
      )}
    </Panel>
  );
}

const PERFORMANCE_COLUMNS = [
  { label: "Retorno" },
  { label: "CDI" },
  { label: "Volat.", title: "Volatilidade anualizada" },
  { label: "Sharpe", title: "Índice de Sharpe" },
];

/** Retorno, CDI, volatilidade e Sharpe por período. */
export function PerformancePanel({ performance }: { performance: AssetMarket["performance"] }) {
  if (performance.length === 0) return null;
  return (
    <Panel className="p-5">
      <PanelHeader
        title="Desempenho"
        subtitle="Comparado ao CDI do mesmo período"
        titleClassName={titleClassName}
      />
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-14 tabular-nums">
          <thead>
            <tr className="text-12 tracking-[.05em] text-mist uppercase">
              <th scope="col" className="pb-2 text-left font-bold">
                Período
              </th>
              {PERFORMANCE_COLUMNS.map(({ label, title }) => (
                <th key={label} scope="col" className="pb-2 text-right font-bold" title={title}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {performance.map((row) => (
              <tr key={row.period} className="border-t border-line">
                <th scope="row" className="py-2.5 text-left font-semibold">
                  {row.period}
                </th>
                <td className="py-2.5 text-right font-bold">{row.returnRate}</td>
                <td className="py-2.5 text-right text-mist">{row.cdi}</td>
                <td className="py-2.5 text-right text-mist">{row.volatility}</td>
                <td className="py-2.5 text-right text-mist">{row.sharpe}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 text-12 leading-[1.5] text-caption">
        Rentabilidade passada não garante rentabilidade futura.
      </p>
    </Panel>
  );
}

/** Último balanço anual (só ações). */
export function BalanceSheetPanel({
  balanceSheet,
}: {
  balanceSheet: NonNullable<AssetMarket["balanceSheet"]>;
}) {
  return (
    <Panel className="p-5">
      <PanelHeader
        title="Balanço"
        subtitle={balanceSheet.caption}
        titleClassName={titleClassName}
      />
      <DetailList items={balanceSheet.items} />
    </Panel>
  );
}
