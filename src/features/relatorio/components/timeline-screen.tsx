"use client";

import { Suspense, useState, type ReactNode } from "react";

import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock, StateBlock } from "@/components/states/state-block";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/acesso/session";
import { isPlanLimitError } from "@/lib/api";

import { prototypeTimeline, prototypeTimelineDays } from "../prototype";
import { toExportPeriod } from "../report-export";
import {
  DEFAULT_REPORT_PERIOD,
  REPORT_PERIOD_OPTIONS,
  useReportTimeline,
  useReportTimelineDays,
  type ReportPeriodId,
  type ReportTimeline,
  type ReportTimelineDay,
  type ReportTimelineKind,
} from "../report-screen";
import { ExportDialogs } from "./export-dialogs";
import { ReportPlanBlock } from "./plan-block";
import { PrototypeExportDialogs } from "./prototype-export-dialogs";
import { TimelineFrame, type TimelineFilter } from "./timeline-frame";

const KIND_OPTIONS: { value: ReportTimelineKind; label: string }[] = [
  { value: "all", label: "Tudo" },
  { value: "income", label: "Entradas" },
  { value: "expense", label: "Saídas" },
  { value: "unusual", label: "Fora do padrão" },
];

/** Linha do tempo: com login, os lançamentos da API; sem, o exemplo do protótipo. */
export function TimelineScreen() {
  const { live } = useSession();
  return live ? <LiveTimeline /> : <PrototypeTimeline />;
}

function LiveTimeline() {
  const [period, setPeriod] = useState<ReportPeriodId>(DEFAULT_REPORT_PERIOD);
  const [kind, setKind] = useState<ReportTimelineKind>("all");
  const summary = useReportTimeline(period, { enabled: true });
  const list = useReportTimelineDays({ period, kind }, { enabled: true });
  const days = list.data ?? [];
  const count = days.reduce((sum, day) => sum + day.items.length, 0);
  const isLoaded = summary.data !== undefined && list.data !== undefined;

  return (
    <>
      <TimelineFrame
        caption={getCaption(summary.data, summary.error)}
        countLabel={isLoaded ? toCountLabel(count, list.hasNextPage) : null}
        periodFilter={toFilter("Período", REPORT_PERIOD_OPTIONS, period, setPeriod)}
        kindFilter={toFilter("Tipo de lançamento", KIND_OPTIONS, kind, setKind)}
        timeline={summary.data}
        days={days}
        replacement={getReplacement(days, isLoaded, summary.error ?? list.error)}
        footer={
          isLoaded && (
            <TimelineFooter
              count={count}
              hasMore={list.hasNextPage}
              isLoadingMore={list.isFetchingNextPage}
              hasDailyBalance={summary.data.hasDailyBalance}
              onLoadMore={() => void list.fetchNextPage()}
            />
          )
        }
      />
      <Suspense>
        <ExportDialogs period={toExportPeriod(period, summary.data)} />
      </Suspense>
    </>
  );
}

function getCaption(timeline: ReportTimeline | undefined, error: Error | null): string {
  if (timeline) return `${timeline.period.rangeLabel} · ${timeline.period.scopeLabel}`;
  return error ? "Todos os bancos" : "Carregando…";
}

const toCountLabel = (count: number, hasMore: boolean) =>
  count === 1 && !hasMore ? "1 lançamento" : `${count}${hasMore ? "+" : ""} lançamentos`;

/** O filtro em pílulas mostra os nomes; a tela guarda o valor que vai para a API. */
function toFilter<Value extends string>(
  label: string,
  options: { value: Value; label: string }[],
  current: Value,
  onChange: (value: Value) => void,
): TimelineFilter {
  return {
    label,
    options: options.map((option) => option.label),
    value: options.find((option) => option.value === current)?.label,
    onChange: (selected) => {
      const option = options.find((item) => item.label === selected);
      if (option) onChange(option.value);
    },
  };
}

function getReplacement(
  days: ReportTimelineDay[],
  isLoaded: boolean,
  error: Error | null,
): ReactNode {
  if (isPlanLimitError(error)) return <ReportPlanBlock />;
  if (error && !isLoaded) return <ErrorBlock />;
  if (!isLoaded) {
    return (
      <>
        <LoadingStatus />
        <p className="m-0 text-14 text-mist">Carregando os lançamentos…</p>
      </>
    );
  }
  if (days.length > 0) return null;
  return (
    <StateBlock icon="file-doc" title="Nenhum lançamento">
      Não há lançamentos desse tipo no período. Escolha outro período ou tipo.
    </StateBlock>
  );
}

function TimelineFooter({
  count,
  hasMore,
  isLoadingMore,
  hasDailyBalance,
  onLoadMore,
}: {
  count: number;
  hasMore: boolean;
  isLoadingMore: boolean;
  hasDailyBalance: boolean;
  onLoadMore: () => void;
}) {
  const countLabel = toCountLabel(count, false);
  return (
    <>
      {(count > 0 || hasMore) && (
        <p className="m-0 text-13 leading-[1.55] text-caption">
          {hasMore
            ? `Mostrando ${countLabel}. Há mais lançamentos no período.`
            : `${countLabel} no período.`}
          {!hasDailyBalance && " Nos períodos por mês, o saldo de cada dia não aparece."}
        </p>
      )}
      {hasMore && (
        <Button
          variant="secondary"
          block
          className="text-15"
          disabled={isLoadingMore}
          onClick={onLoadMore}
        >
          <span>{isLoadingMore ? "Carregando…" : "Mostrar mais lançamentos"}</span>
        </Button>
      )}
    </>
  );
}

const PROTOTYPE_PERIOD_FILTER: TimelineFilter = {
  label: "Período",
  options: [...REPORT_PERIOD_OPTIONS.map((option) => option.label), "Personalizado"],
  defaultValue: "Este mês",
};
const PROTOTYPE_KIND_FILTER: TimelineFilter = {
  label: "Tipo de lançamento",
  options: KIND_OPTIONS.map((option) => option.label),
};

function PrototypeTimeline() {
  return (
    <>
      <TimelineFrame
        caption={getCaption(prototypeTimeline, null)}
        countLabel="118 lançamentos"
        periodFilter={PROTOTYPE_PERIOD_FILTER}
        kindFilter={PROTOTYPE_KIND_FILTER}
        timeline={prototypeTimeline}
        days={prototypeTimelineDays}
        replacement={null}
        footer={
          <>
            <p className="m-0 text-13 leading-[1.55] text-caption">
              Dias 2 a 4, 6 a 9 e 11 a 14 agrupados. Toque em “Mostrar todos os dias” para abrir
              cada um.
            </p>
            <Button variant="secondary" block className="text-15">
              <span>Mostrar todos os dias</span>
            </Button>
          </>
        }
      />
      <Suspense>
        <PrototypeExportDialogs />
      </Suspense>
    </>
  );
}
