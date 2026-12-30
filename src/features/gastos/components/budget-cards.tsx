import Link from "next/link";

import { ValueBars } from "@/components/charts/value-bars";
import { Icon, type IconName } from "@/components/ui/icon";
import { ListRow, RowList } from "@/components/ui/list-row";
import { MataCard } from "@/components/ui/mata-card";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { Tag } from "@/components/ui/tag";
import { barWidth } from "@/lib/bar-width";
import { cn } from "@/lib/utils";

import type {
  BudgetDetailData,
  BudgetRow,
  BudgetSituation,
  BudgetsScreenData,
} from "../budgets-screen";
import { budgetFill, warningMarks } from "./budget-meter";

const situationTags = {
  on_track: { label: "No ritmo", tone: "folha" },
  near_limit: { label: "Perto do teto", tone: "tucano" },
  exceeded: { label: "Estourou", tone: "urucum" },
} as const;

function BudgetSituationTag({ situation }: { situation: BudgetSituation }) {
  const { label, tone } = situationTags[situation];
  return (
    <Tag tone={tone} status>
      {label}
    </Tag>
  );
}

/** Ícone por categoria da API (e as do protótipo); as demais usam a etiqueta. */
const categoryIcons: Record<string, IconName> = {
  transport: "car-front",
  transporte: "car-front",
  leisure: "star",
  lazer: "star",
};

/** Barra translúcida sobre a mata, com as marcas dos avisos que já chegaram. */
function MataBar({
  usedPct,
  color = "bg-tucano",
  reachedMarks = [],
  isLarge = false,
}: {
  usedPct: number;
  color?: string;
  reachedMarks?: number[];
  isLarge?: boolean;
}) {
  const shape = isLarge ? "h-3 rounded-md" : "h-2.5 rounded-[5px]";
  return (
    <div aria-hidden="true" className={cn("relative bg-[rgba(11,17,14,.55)]", shape)}>
      <div
        className={cn("origin-left animate-grow-x", color, shape)}
        style={{ width: barWidth(usedPct) }}
      />
      {reachedMarks.map((percent) => (
        <span
          key={percent}
          aria-hidden="true"
          className="absolute -top-[3px] h-4.5 w-0.5 rounded-[1px] bg-sand"
          style={{ left: `calc(${barWidth(percent)} - 1px)` }}
        />
      ))}
    </div>
  );
}

/** Soma dos tetos do mês. */
export function BudgetsSummaryCard({
  summary,
  monthName,
}: Pick<BudgetsScreenData, "summary"> & { monthName: string }) {
  return (
    <MataCard>
      <span className="text-14 text-[#C5D8CB] first-letter:uppercase">
        {monthName} · {summary.activeCountLabel}
      </span>
      <span className="font-display text-34 leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums">
        {summary.spent.formatted}
        <span className="text-16 font-medium text-mist"> de {summary.limit.formatted}</span>
      </span>
      <MataBar usedPct={summary.usedPct} />
      <span className="text-14 text-[#E4EEE6]">{summary.note}</span>
    </MataCard>
  );
}

/** Destaque do detalhe de um teto. */
export function BudgetHighlightCard({ detail }: { detail: BudgetDetailData }) {
  const { budget, highlight, month } = detail;
  return (
    <MataCard className="p-5.5">
      <div className="flex items-center gap-2.5">
        <span className="grow text-14 text-[#C5D8CB]">
          {budget.categoryName} · {month.name}
        </span>
        <BudgetSituationTag situation={budget.situation} />
      </div>
      <span className="font-display text-36 leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums">
        {budget.exactSpent.formatted}
        <span className="text-16 font-medium text-mist"> de {budget.exactLimit.formatted}</span>
      </span>
      <MataBar
        usedPct={budget.usedPct}
        color={budgetFill[budget.status]}
        reachedMarks={warningMarks(budget.marks)
          .filter((mark) => mark.isReached)
          .map((mark) => mark.percent)}
        isLarge
      />
      <span className="text-14 text-[#E4EEE6]">
        {highlight.usedPctLabel} · faltam{" "}
        <strong className="text-white">{highlight.remaining.formatted}</strong>
        {highlight.projected && (
          <>
            {" "}
            · no ritmo atual, fecha perto de{" "}
            <strong className="text-white">{highlight.projected.formatted}</strong>
          </>
        )}
      </span>
    </MataCard>
  );
}

/** Um teto na lista: categoria, gasto × teto, situação, trilho com avisos e previsão. */
function BudgetListItem({ budget }: { budget: BudgetRow }) {
  const limitMark = budget.marks.at(-1);
  const amounts = (
    <>
      <strong className="text-sand">{budget.exactSpent.formatted}</strong> de{" "}
      {budget.exactLimit.formatted}
    </>
  );
  return (
    <li className="flex flex-col gap-2.5 border-b border-line py-4 last:border-b-0">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-shade text-mist"
        >
          <Icon name={categoryIcons[budget.categoryId] ?? "tag"} />
        </span>
        <span className="flex min-w-0 grow flex-col leading-[1.35]">
          <strong className="text-16">
            <Link
              href={`/alertas/tetos/${budget.id}`}
              className="text-sand no-underline hover:underline"
            >
              {budget.categoryName}
            </Link>
          </strong>
          <span className="text-13 text-mist tabular-nums @tab:hidden">{amounts}</span>
        </span>
        <BudgetSituationTag situation={budget.situation} />
        <span className="hidden text-14 whitespace-nowrap text-mist tabular-nums @tab:inline">
          {amounts}
        </span>
      </div>
      <BudgetTrack budget={budget} />
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-3">
          {warningMarks(budget.marks).map((mark) => (
            <span
              key={mark.percent}
              className={cn(
                "text-12",
                mark.isReached ? "font-bold text-folha" : "font-medium text-caption",
              )}
            >
              {`${mark.isReached ? "✓ " : ""}${mark.amount.formatted}`}
            </span>
          ))}
          {limitMark && (
            <span className="text-12 text-caption">teto {limitMark.amount.formatted}</span>
          )}
        </div>
        <span className="text-right text-13 text-mist">{budget.summary}</span>
      </div>
    </li>
  );
}

function BudgetTrack({ budget }: { budget: BudgetRow }) {
  return (
    <div aria-hidden="true" className="relative h-2.5 rounded-[5px] bg-shade">
      <div
        className={cn("h-2.5 origin-left animate-grow-x rounded-[5px]", budgetFill[budget.status])}
        style={{ width: barWidth(budget.usedPct) }}
      />
      {warningMarks(budget.marks).map((mark) => (
        <span
          key={mark.percent}
          aria-hidden="true"
          className={cn(
            "absolute -top-[3px] h-4 w-0.5 rounded-[1px]",
            mark.isReached ? "bg-sand" : "bg-line-strong",
          )}
          style={{ left: `calc(${barWidth(mark.percent)} - 1px)` }}
        />
      ))}
    </div>
  );
}

function SituationLegend() {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-13 text-mist">
      <BudgetSituationTag situation="on_track" />
      <span>abaixo de 70% do teto</span>
      <BudgetSituationTag situation="near_limit" />
      <span>70% ou mais</span>
      <BudgetSituationTag situation="exceeded" />
      <span>passou do teto no mês</span>
    </div>
  );
}

/** Lista "Tetos do mês" com a legenda das situações. */
export function BudgetListPanel({ items }: { items: BudgetRow[] }) {
  return (
    <Panel className="gap-2.5 p-5.5">
      <PanelHeader
        title="Tetos do mês"
        subtitle="Cada aviso chega uma vez por mês, somando crédito e débito"
        titleClassName="text-19 tracking-normal"
      />
      <ul className="m-0 flex list-none flex-col p-0">
        {items.map((budget) => (
          <BudgetListItem key={budget.id} budget={budget} />
        ))}
      </ul>
      <SituationLegend />
    </Panel>
  );
}

export function PreviousMonthsPanel({
  months,
  className,
}: {
  months: BudgetsScreenData["previousMonths"];
  className?: string;
}) {
  return (
    <Panel className={cn("gap-3.5 p-5.5", className)}>
      <PanelHeader title="Meses anteriores" titleClassName="text-18 tracking-normal" />
      <RowList>
        {months.map((month, index) => (
          <ListRow
            key={month.month}
            title={month.name}
            meta={month.note}
            value={<BudgetSituationTag situation={month.hasExceeded ? "exceeded" : "on_track"} />}
            divider={index < months.length - 1}
          />
        ))}
      </RowList>
    </Panel>
  );
}

const HISTORY_CHART_HEIGHT = 170;

/** Gastos da categoria nos últimos 6 meses (em urucum os meses que passaram do teto). */
export function BudgetHistoryChart({
  history,
  width = 340,
}: {
  history: BudgetDetailData["history"];
  /** Largura do viewBox (340 no celular e tablet, 420 no desktop). */
  width?: number;
}) {
  return (
    <ValueBars
      width={width}
      height={HISTORY_CHART_HEIGHT}
      label={history.description}
      items={history.months.map((month) => ({
        label: month.label,
        value: month.spentCents,
        display: month.spentLabel,
        color: month.isOverLimit ? "#FF6A50" : "#6DB3EC",
      }))}
    />
  );
}
