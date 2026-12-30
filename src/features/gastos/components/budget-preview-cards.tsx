import { ErrorBlock } from "@/components/states/state-block";
import { FormStat } from "@/components/ui/form";
import { cn } from "@/lib/utils";

import type { BudgetPreviewData } from "../budget-form";
import { BudgetBar } from "./budget-meter";
import { CategoryHistoryChart, type ChartVariant } from "./category-history-chart";

/** A prévia e o histórico ao lado (ou embaixo) do formulário de teto. */
export type BudgetPreviewState = {
  /** `undefined` sem categoria escolhida ou enquanto carrega. */
  preview: BudgetPreviewData | undefined;
  hasFailed: boolean;
  /** O que aparece no lugar da prévia. */
  emptyText: string;
};

export function BudgetPreviewCards({
  variant,
  preview,
  hasFailed,
  emptyText,
}: BudgetPreviewState & { variant: ChartVariant }) {
  if (hasFailed) {
    return (
      <section className="flex rounded-card border border-line bg-card p-6">
        <ErrorBlock />
      </section>
    );
  }
  if (!preview) return <EmptyPreview>{emptyText}</EmptyPreview>;
  return (
    <>
      {preview.progress ? (
        <ProgressCard progress={preview.progress} isLarge={variant === "desktop"} />
      ) : (
        <EmptyPreview>Digite o valor do teto para ver como o mês está.</EmptyPreview>
      )}
      <HistoryCard variant={variant} preview={preview} />
    </>
  );
}

function EmptyPreview({ children }: { children: string }) {
  return (
    <p
      role="status"
      className="m-0 rounded-card border border-dashed border-line-strong p-5 text-14 text-mist"
    >
      {children}
    </p>
  );
}

/** Prévia do teto com os gastos de hoje. */
function ProgressCard({
  progress,
  isLarge,
}: {
  progress: NonNullable<BudgetPreviewData["progress"]>;
  isLarge: boolean;
}) {
  const { usedPct, status, marks, note } = progress;
  if (isLarge) {
    return (
      <section className="flex min-w-0 flex-col gap-4 rounded-card border border-line bg-card p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="m-0 font-display text-18 leading-[1.25] font-bold">
            Prévia com seus gastos de hoje
          </h2>
          <span className="text-14 text-mist">
            <strong className="font-display text-22 text-sand tabular-nums">
              {progress.spent.formatted}
            </strong>{" "}
            de {progress.limit.formatted} · {progress.usedPctLabel}
          </span>
        </div>
        <BudgetBar usedPct={usedPct} status={status} marks={marks} size="lg" />
        <p className="m-0 text-14 leading-[1.55] text-mist">{note}</p>
      </section>
    );
  }
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-card border border-line bg-card p-4 @tab:p-5">
      <span className="text-13 font-bold text-mist">Prévia com seus gastos de hoje</span>
      <BudgetBar usedPct={usedPct} status={status} marks={marks} />
      <p className="m-0 text-14 leading-[1.55] text-mist">{note}</p>
    </section>
  );
}

const historyCardClass: Record<ChartVariant, string> = {
  desktop: "grow p-6",
  tablet: "p-5",
  mobile: "p-4",
};

/** Histórico da categoria nos últimos meses, com o teto novo. */
function HistoryCard({ variant, preview }: { variant: ChartVariant; preview: BudgetPreviewData }) {
  const { history, progress } = preview;
  const isMobile = variant === "mobile";
  const tile = {
    labelClassName: isMobile ? "text-12" : "text-13",
    valueClassName: isMobile ? "text-17" : "text-19",
  };
  const tileClass = isMobile ? "px-3.5 py-3" : undefined;
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-card border border-line bg-card",
        historyCardClass[variant],
      )}
    >
      <div className="flex flex-col gap-1">
        <h2
          className={cn(
            "m-0 font-display leading-[1.25] font-bold",
            isMobile ? "text-17" : "text-18",
          )}
        >
          {history.title}
        </h2>
        {history.note && (
          <p className={cn("m-0 text-mist", isMobile ? "text-13" : "text-14")}>{history.note}</p>
        )}
      </div>
      <CategoryHistoryChart
        variant={variant}
        history={history}
        limitLabel={progress?.limit.formatted ?? null}
      />
      <HistoryLegend
        limitLabel={progress?.limit.formatted ?? null}
        average={history.averageCents === null ? null : history.average}
        className={isMobile ? "text-12" : "text-13"}
      />
      <dl className={cn("m-0 grid", isMobile ? "grid-cols-2 gap-2" : "grid-cols-3 gap-3")}>
        <FormStat {...history.average} {...tile} className={tileClass} />
        <FormStat
          {...history.largest}
          {...tile}
          tone="urucum"
          className={cn(tileClass, isMobile && "order-last col-span-full")}
        />
        <FormStat {...history.overLimit} {...tile} className={tileClass} />
      </dl>
      <span className="text-12 text-caption">{history.footnote}</span>
    </section>
  );
}

function HistoryLegend({
  limitLabel,
  average,
  className,
}: {
  limitLabel: string | null;
  average: BudgetPreviewData["history"]["average"] | null;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-x-5 gap-y-2 text-mist", className)}>
      {limitLabel && (
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="w-5.5 border-t-2 border-dashed border-tucano" />
          Teto novo: {limitLabel}
        </span>
      )}
      {average && (
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="w-5.5 border-t-2 border-dotted border-mist" />
          {average.label}: {average.value}
        </span>
      )}
      {limitLabel && (
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3 rounded-[3px] bg-urucum" />
          Passou do teto
        </span>
      )}
    </div>
  );
}
