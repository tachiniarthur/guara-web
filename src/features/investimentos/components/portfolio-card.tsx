"use client";

import type { ReactNode } from "react";

import { CardBody } from "@/components/states/screen-state-context";
import { CompactStateBlock, RetryButton } from "@/components/states/state-block";
import { ButtonLink } from "@/components/ui/button";
import { chipClass } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { Panel } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

import type { Portfolio } from "../investments-screen";
import { PERFORMANCE_PERIODS } from "../performance-periods";
import type { PerformanceState } from "../use-performance-state";
import { directionTextClass } from "./position-parts";
import { PerformanceChart } from "./performance-chart";

type Variant = "desktop" | "tablet" | "mobile";
type Stat = { id: string; label: string; value: string; detail: string; tone: string };

/** Patrimônio investido, rentabilidade no período escolhido (6M, 12M, Tudo) e números do ano. */
export function PortfolioCard({
  portfolio,
  performance,
  profileLink,
  variant,
}: {
  portfolio: Portfolio;
  performance: PerformanceState;
  /** Atalho para o perfil de investidor (celular). */
  profileLink?: ReactNode;
  variant: Variant;
}) {
  const stats = toStats(portfolio, performance);
  const chart = (
    <PerformanceArea performance={performance}>
      <PerformanceChart performance={performance.view} />
    </PerformanceArea>
  );
  if (variant === "desktop") {
    return (
      <Panel className="gap-4 p-6">
        <CardBody className="grow gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <InvestedAmount portfolio={portfolio} amountClassName="text-34" />
            <PeriodChips performance={performance} size="md" />
          </div>
          {chart}
          <StatTiles stats={stats} />
          <NetWorthLine portfolio={portfolio} />
        </CardBody>
      </Panel>
    );
  }
  if (variant === "tablet") {
    return (
      <Panel className="gap-3">
        <CardBody className="grow gap-3">
          <InvestedAmount portfolio={portfolio} amountClassName="text-30" />
          <PeriodChips performance={performance} size="sm" />
          {chart}
          <StatList stats={stats} />
          <NetWorthTile portfolio={portfolio} />
        </CardBody>
      </Panel>
    );
  }
  return (
    <Panel className="gap-2 p-4.5">
      <CardBody className="grow gap-2">
        <div className="flex items-center justify-between">
          <span className="text-14 text-mist">Patrimônio investido</span>
          {profileLink}
        </div>
        <Amount portfolio={portfolio} className="text-34" />
        <MonthChange portfolio={portfolio} />
        <div className="mt-2">
          <PeriodChips performance={performance} size="sm" />
        </div>
        <div className="mt-2 flex items-center justify-between text-13 text-caption">
          <span>{performance.view.title}</span>
          <ChartLegend />
        </div>
        {chart}
        <div className="h-1" />
        <StatList stats={stats} />
        <NetWorthTile portfolio={portfolio} />
        <ButtonLink href="/simulador" variant="primary" size="md" block className="text-15">
          <Icon name="simulator" size={18} />
          <span>Simular cenário</span>
        </ButtonLink>
      </CardBody>
    </Panel>
  );
}

/** A rentabilidade do período escolhido entra como o primeiro dos números. */
function toStats({ stats }: Portfolio, { view, hasFailed }: PerformanceState): Stat[] {
  return [
    {
      id: "performance",
      label: view.title,
      value: view.total,
      detail: view.cdiLabel,
      tone: hasFailed ? "text-caption" : directionTextClass(view.totalDirection),
    },
    ...stats.map((stat) => ({ ...stat, tone: "text-sand" })),
  ];
}

function InvestedAmount({
  portfolio,
  amountClassName,
}: {
  portfolio: Portfolio;
  amountClassName: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-14 text-mist">Patrimônio investido</span>
      <Amount portfolio={portfolio} className={amountClassName} />
      <MonthChange portfolio={portfolio} />
    </div>
  );
}

function Amount({ portfolio, className }: { portfolio: Portfolio; className: string }) {
  return (
    <span
      className={cn(
        "font-display leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums",
        className,
      )}
    >
      {portfolio.invested.formatted}
    </span>
  );
}

function MonthChange({ portfolio: { monthChange } }: { portfolio: Portfolio }) {
  return (
    <span className={cn("text-14 font-bold", directionTextClass(monthChange.direction))}>
      {monthChange.label}
    </span>
  );
}

function PeriodChips({
  performance: { period: selected, setPeriod },
  size,
}: {
  performance: PerformanceState;
  size: "md" | "sm";
}) {
  return (
    <div role="group" aria-label="Período do gráfico" className="flex gap-1.5">
      {PERFORMANCE_PERIODS.map(({ value, label, text }) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === selected}
          aria-label={`${label}: rentabilidade ${text}`}
          onClick={() => setPeriod(value)}
          className={cn(
            chipClass(value === selected),
            size === "sm" && "h-8 px-3 text-13 font-semibold",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function ChartLegend() {
  return (
    <span className="flex items-center gap-3">
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="h-0.5 w-3.5 bg-folha" />
        Carteira
      </span>
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="h-0 w-3.5 border-t-2 border-dashed border-caption" />
        CDI
      </span>
    </span>
  );
}

/**
 * Enquanto o novo período carrega, a curva anterior fica esmaecida (sem se redesenhar); se ele não
 * vier, o aviso ocupa o lugar do gráfico.
 */
function PerformanceArea({
  performance: { isLoading, hasFailed, retry },
  children,
}: {
  performance: PerformanceState;
  children: ReactNode;
}) {
  if (hasFailed) {
    return (
      <div className="flex min-h-36 items-center rounded-tile border border-line px-4 py-3">
        <CompactStateBlock
          icon="alert-triangle"
          tone="error"
          title="Não deu para carregar o período"
          action={<RetryButton compact onClick={retry} />}
        >
          Tente de novo ou escolha outro período.
        </CompactStateBlock>
      </div>
    );
  }
  return (
    <div
      aria-busy={isLoading || undefined}
      className={cn(
        "transition-opacity duration-(--duration-hover) ease-out-soft",
        isLoading && "opacity-45",
      )}
    >
      {children}
    </div>
  );
}

function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <div className="mt-auto grid grid-cols-3 gap-3">
      {stats.map(({ id, label, value, detail, tone }) => (
        <div key={id} className="flex min-w-0 flex-col gap-0.5 rounded-tile bg-field px-4 py-3.5">
          <span className="text-13 text-caption">{label}</span>
          <strong className={cn("font-display text-22 tabular-nums", tone)}>{value}</strong>
          <span className="text-12 text-mist">{detail}</span>
        </div>
      ))}
    </div>
  );
}

function StatList({ stats }: { stats: Stat[] }) {
  return (
    <dl className="m-0 mt-auto flex flex-col">
      {stats.map(({ id, label, value, detail, tone }) => (
        <div
          key={id}
          className="flex items-baseline justify-between gap-3 border-t border-line py-2.5"
        >
          <dt className="flex min-w-0 flex-col leading-[1.35]">
            <span className="text-14 text-mist">{label}</span>
            <span className="text-12 text-caption">{detail}</span>
          </dt>
          <dd className={cn("m-0 text-16 font-bold whitespace-nowrap tabular-nums", tone)}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function NetWorthLine({ portfolio: { netWorth, invested, belongings } }: { portfolio: Portfolio }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-tile border border-line px-4 py-3 text-13 text-mist">
      <span>Patrimônio total com bens</span>
      <strong className="text-16 text-sand tabular-nums">{netWorth.formatted}</strong>
      <span>
        investimentos {invested.formatted} + bens {belongings.formatted}
      </span>
    </div>
  );
}

function NetWorthTile({ portfolio: { netWorth, belongings } }: { portfolio: Portfolio }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-tile border border-line px-3.5 py-3 text-12 text-caption">
      <span className="text-13 text-mist">Patrimônio total com bens</span>
      <strong className="text-18 text-sand tabular-nums">{netWorth.formatted}</strong>
      <span>investimentos + bens de {belongings.formatted}</span>
    </div>
  );
}
