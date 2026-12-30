import type { ReactNode } from "react";

import { ChartFit } from "@/components/charts/chart-fit";
import { StateBlock, StateSwap } from "@/components/states/state-block";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { TextParts } from "@/components/ui/text-parts";
import { cn } from "@/lib/utils";

import type { ReportBalance, ReportFlow, ReportScreenData } from "../report-screen";
import { BalanceChart } from "./balance-chart";
import { CardSubtitle, getCardReplacement, type ReportCardProps } from "./card-state";
import type { ReportChartVariant } from "./chart-frame";
import { FlowChart } from "./flow-chart";

const noMovements = (
  <StateBlock icon="file-doc" title="Sem movimentos no período">
    Não há entradas nem saídas nesse período nos bancos conectados. Escolha outro período.
  </StateBlock>
);

/** Saldo ponto a ponto e entradas e saídas por grupo (dia, semana ou mês). */
export function BalanceCard({ report, state }: ReportCardProps) {
  const { balance, flow, totals, period } = report;
  return (
    <Panel className="gap-4 p-4 @tab:p-5 @desk:p-6">
      <PanelHeader
        title="Como o saldo andou"
        subtitle={
          <CardSubtitle state={state}>{`${period.rangeLabel} · ${period.scopeLabel}`}</CardSubtitle>
        }
      />
      <StateSwap replacement={getCardReplacement(state, noMovements)} className="grow">
        <div className="grid grid-cols-1 items-stretch gap-4 @desk:grid-cols-2">
          <BalanceBlock balance={balance} />
          <FlowBlock flow={flow} totals={totals} />
        </div>
      </StateSwap>
    </Panel>
  );
}

function BalanceBlock({ balance }: { balance: ReportBalance }) {
  const { start, today, outlook } = balance.stats;
  const hasEvent = (kind: "income" | "expense") =>
    balance.events.some((event) => event.kind === kind);
  return (
    <ChartBlock
      title={balance.title}
      subtitle={balance.subtitle}
      stats={
        <>
          <Stat {...start} />
          <Stat {...today} />
          <Stat {...outlook} valueClassName="text-arara" />
        </>
      }
      renderChart={(variant) => <BalanceChart variant={variant} balance={balance} />}
      legend={
        <>
          <LegendItem swatchClassName="h-[3px] w-4.5 rounded-[2px] bg-arara">Saldo</LegendItem>
          {balance.projectionNote && (
            <LegendItem swatchClassName="w-4.5 border-t-2 border-dashed border-arara">
              {balance.projectionNote}
            </LegendItem>
          )}
          {hasEvent("income") && (
            <LegendItem swatchClassName="size-3.5 rounded-full border-2 border-arara">
              Maiores entradas
            </LegendItem>
          )}
          {hasEvent("expense") && (
            <LegendItem swatchClassName="size-3.5 rounded-full border-2 border-urucum">
              Maior saída
            </LegendItem>
          )}
        </>
      }
      footer={<TextParts parts={balance.conclusion} />}
    />
  );
}

function FlowBlock({ flow, totals }: { flow: ReportFlow; totals: ReportScreenData["totals"] }) {
  return (
    <ChartBlock
      title={flow.title}
      subtitle={
        <>
          <span className="@tab:hidden">{flow.shortSubtitle}</span>
          <span className="hidden @tab:inline">{flow.subtitle}</span>
        </>
      }
      stats={
        <>
          <Stat label="Entrou" value={totals.income.formatted} valueClassName="text-arara" />
          <Stat label="Saiu" value={totals.spent.formatted} valueClassName="text-urucum" />
          <Stat {...flow.mostExpensive} />
        </>
      }
      renderChart={(variant) => <FlowChart variant={variant} flow={flow} />}
      legend={
        <>
          <LegendItem swatchClassName="size-3 rounded-[3px] bg-arara">Entradas</LegendItem>
          <LegendItem swatchClassName="size-3 rounded-[3px] bg-urucum">Saídas</LegendItem>
          {flow.partialNote && <span className="text-caption">{`*${flow.partialNote}`}</span>}
        </>
      }
      footer={<TextParts parts={flow.conclusion} />}
    />
  );
}

function ChartBlock({
  title,
  subtitle,
  stats,
  renderChart,
  legend,
  footer,
}: {
  title: string;
  subtitle: ReactNode;
  stats: ReactNode;
  renderChart: (variant: ReportChartVariant) => ReactNode;
  legend: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3.5 rounded-[1.125rem] bg-field p-[1.125rem]">
      <div className="flex flex-col gap-0.5">
        <h3 className="m-0 text-16 font-bold">{title}</h3>
        <p className="m-0 text-13 text-caption">{subtitle}</p>
      </div>
      <div className="flex flex-wrap gap-7">{stats}</div>
      <ChartFit
        narrow={renderChart("mobile")}
        medium={renderChart("tablet")}
        wide={renderChart("desktop")}
      />
      <div className="flex flex-wrap gap-x-4.5 gap-y-2 text-13 text-mist">{legend}</div>
      <p className="m-0 text-13 leading-normal text-mist">{footer}</p>
    </div>
  );
}

function Stat({
  label,
  value,
  valueClassName = "text-sand",
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="text-13 text-caption">{label}</span>
      <strong className={cn("text-18 whitespace-nowrap tabular-nums", valueClassName)}>
        {value}
      </strong>
    </div>
  );
}

function LegendItem({
  swatchClassName,
  children,
}: {
  swatchClassName: string;
  children: ReactNode;
}) {
  return (
    <span className="flex items-center gap-1.5">
      <span aria-hidden="true" className={swatchClassName} />
      {children}
    </span>
  );
}
