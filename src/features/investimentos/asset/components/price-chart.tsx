import { LineSeries } from "@/components/charts/line-series";
import { CompactStateBlock } from "@/components/states/state-block";
import { Spinner } from "@/components/ui/spinner";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { AssetMarket, HistoryRange, PriceHistory } from "../asset-screen";
import { HISTORY_RANGE_OPTIONS } from "../history-ranges";
import { ChangeText } from "./change-text";

/** A cotação, a variação do dia e a escolha do período do gráfico. */
export function QuoteHeader({
  market: { price, dayChange, quotedLabel },
  range,
  onRangeChange,
  priceClassName,
}: {
  market: AssetMarket;
  range: HistoryRange;
  onRangeChange: (range: HistoryRange) => void;
  priceClassName: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-col gap-1">
        <span className="text-14 text-mist">Cotação</span>
        <span
          className={cn("font-display leading-[1.1] font-extrabold tabular-nums", priceClassName)}
        >
          {price.formatted}
        </span>
        <span className="flex items-center gap-2 text-13 text-caption">
          <ChangeText change={dayChange} className="text-14" />
          hoje{quotedLabel && ` · ${quotedLabel}`}
        </span>
      </div>
      <SegmentedControl
        label="Período do gráfico"
        size="sm"
        value={range}
        onValueChange={onRangeChange}
        options={HISTORY_RANGE_OPTIONS}
      />
    </div>
  );
}

/** Fechamento no período, com a linha do preço médio se ela for pedida. */
export function PriceChart({
  history,
  hasFailed,
  averagePrice,
  isLarge = false,
}: {
  history: PriceHistory | undefined;
  hasFailed: boolean;
  averagePrice?: { cents: number | null; formatted: string } | null;
  isLarge?: boolean;
}) {
  if (hasFailed) {
    return (
      <CompactStateBlock icon="alert-triangle" title="Não deu para carregar o histórico">
        Tente de novo em instantes.
      </CompactStateBlock>
    );
  }
  if (!history) {
    return (
      <div className={cn("flex items-center justify-center", isLarge ? "h-80" : "h-[13.75rem]")}>
        <Spinner size={28} />
      </div>
    );
  }
  // Com menos de dois fechamentos não há linha para desenhar.
  const canDraw = history.points.length >= 2;
  return (
    <>
      {canDraw ? (
        <LineSeries
          height={isLarge ? 320 : undefined}
          points={history.points.map(({ label, closeCents }) => ({ label, value: closeCents }))}
          label={history.description}
          format={formatCurrency}
          tickFormat={formatTick}
          target={
            averagePrice?.cents
              ? {
                  value: averagePrice.cents,
                  label: `Seu preço médio ${averagePrice.formatted}`,
                }
              : undefined
          }
        />
      ) : (
        <p className={cn("m-0 text-center text-14 text-mist", isLarge ? "py-10" : "py-8")}>
          Sem histórico para este período.
        </p>
      )}
      {history.limitNote && <p className="m-0 text-13 text-caption">{history.limitNote}</p>}
    </>
  );
}

/** Centavos na linha de grade: "38", "9,75" ou "120 mil" (o eixo é estreito). */
function formatTick(cents: number): string {
  const reais = cents / 100;
  if (reais >= 10_000) return `${formatDecimal(reais / 1_000, 0)} mil`;
  return formatDecimal(reais, reais < 10 ? 2 : 0);
}

const formatDecimal = (value: number, maximumFractionDigits: number) =>
  value.toLocaleString("pt-BR", { maximumFractionDigits });
