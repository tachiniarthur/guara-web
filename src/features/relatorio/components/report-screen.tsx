"use client";

import { Suspense, useState, type ReactNode } from "react";

import { OpenChat } from "@/components/chat/open-chat";
import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { parseScreenState, type ScreenState } from "@/components/states/screen-state";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { AddChip, FilterChips } from "@/components/ui/filter-chips";
import { Icon } from "@/components/ui/icon";
import { IconButtonLink, iconButtonVariants } from "@/components/ui/icon-button";
import { Panel } from "@/components/ui/panel";
import { useSession } from "@/features/acesso/session";
import { isPlanLimitError } from "@/lib/api";

import { prototypeReport } from "../prototype";
import { toExportPeriod } from "../report-export";
import { EMPTY_REPORT } from "../report-placeholder";
import {
  DEFAULT_REPORT_PERIOD,
  REPORT_PERIOD_OPTIONS,
  useReportScreen,
  type ReportPeriodId,
  type ReportScreenData,
} from "../report-screen";
import { BalanceCard } from "./balance-card";
import { ComparisonCard } from "./comparison-card";
import { ExportDialogs } from "./export-dialogs";
import { ExportMenu, PrototypeExportMenu } from "./export-menu";
import { MovementsCard } from "./movements-card";
import { ReportPlanBlock } from "./plan-block";
import { PrototypeExportDialogs } from "./prototype-export-dialogs";
import { TotalsCard } from "./totals-card";

/** `estado`: estados do protótipo (`?estado=`), abertos pela prévia (ver `src/proxy.ts`). */
export function ReportScreen({ estado }: { estado?: string }) {
  const { live } = useSession();
  return live ? <LiveReport /> : <PrototypeReport state={parseScreenState(estado)} />;
}

function LiveReport() {
  const [period, setPeriod] = useState<ReportPeriodId>(DEFAULT_REPORT_PERIOD);
  const { data, error } = useReportScreen(period, { enabled: true });
  const exportPeriod = toExportPeriod(period, data);
  return (
    <>
      <ReportFrame
        report={data ?? EMPTY_REPORT}
        state={getLiveState(data, error)}
        isOutsidePlan={isPlanLimitError(error)}
        // O filtro continua ativo enquanto o novo período carrega.
        filter={
          <PeriodFilter value={period} onChange={(value) => setPeriod(value as ReportPeriodId)} />
        }
        exportMenu={<ExportMenu period={exportPeriod} />}
      />
      <Suspense>
        <ExportDialogs period={exportPeriod} />
      </Suspense>
    </>
  );
}

/** Carregando até a API responder, erro se ela falhar, vazio sem movimentos. */
function getLiveState(data: ReportScreenData | undefined, error: Error | null): ScreenState | null {
  if (!data) return error ? "erro" : "carregando";
  return data.hasMovements ? null : "vazio";
}

function PrototypeReport({ state }: { state: ScreenState | null }) {
  return (
    <>
      <ReportFrame
        report={prototypeReport}
        state={state}
        filter={
          <Skeleton active={state === "carregando"}>
            <PeriodFilter
              trailing={
                <AddChip icon="calendar" className="h-10 px-3.5">
                  Personalizado
                </AddChip>
              }
            />
          </Skeleton>
        }
        exportMenu={<PrototypeExportMenu />}
      />
      <Suspense>
        <PrototypeExportDialogs />
      </Suspense>
    </>
  );
}

function PeriodFilter({
  value,
  onChange,
  trailing,
}: {
  value?: ReportPeriodId;
  onChange?: (value: string) => void;
  trailing?: ReactNode;
}) {
  return (
    <FilterChips
      label="Período"
      options={REPORT_PERIOD_OPTIONS}
      value={value}
      onChange={onChange}
      defaultValue={DEFAULT_REPORT_PERIOD}
      size="base"
      wrap={false}
      className="gap-1.5 @tab:flex-wrap @tab:overflow-visible"
      trailing={trailing}
    />
  );
}

function ReportFrame({
  report,
  state,
  isOutsidePlan = false,
  filter,
  exportMenu,
}: {
  report: ReportScreenData;
  state: ScreenState | null;
  isOutsidePlan?: boolean;
  filter: ReactNode;
  exportMenu: ReactNode;
}) {
  const { rangeLabel, scopeLabel } = report.period;
  return (
    <Page
      padding="list"
      className="gap-4 lg:pb-9 @tab:gap-[1.125rem] @desk:gap-6"
      header={<ReportMobileHeader subtitle={isOutsidePlan ? undefined : rangeLabel} />}
    >
      <Breadcrumb className="hidden flex-wrap @tab:flex" items={[{ label: "Relatórios" }]} />
      {state === "carregando" && <LoadingStatus />}
      <header className="hidden flex-col gap-1.5 @tab:flex">
        <h1 className="m-0 font-display text-26 leading-[1.15] font-extrabold tracking-[-0.01em] @desk:text-32">
          O que aconteceu com seu dinheiro
        </h1>
        {!isOutsidePlan && (
          <p className="m-0 text-15 text-mist">{`${rangeLabel} · ${scopeLabel}`}</p>
        )}
      </header>

      {/* Acima dos cards: o menu de Exportar abre por cima deles. */}
      <div className="relative z-10 flex flex-col gap-4 @tab:flex-row @tab:items-center @tab:justify-between @tab:gap-3 @desk:gap-4">
        {filter}
        {!isOutsidePlan && exportMenu}
      </div>

      {isOutsidePlan ? (
        <Panel className="py-10">
          <ReportPlanBlock />
        </Panel>
      ) : (
        <Skeleton active={state === "carregando"}>
          <TotalsCard report={report} state={state} />
          <BalanceCard report={report} state={state} />
          <div className="flex flex-col gap-4 @desk:grid @desk:grid-cols-2 @desk:items-stretch @desk:gap-5">
            <MovementsCard report={report} state={state} />
            <ComparisonCard report={report} state={state} />
          </div>
        </Skeleton>
      )}
    </Page>
  );
}

function ReportMobileHeader({ subtitle }: { subtitle?: string }) {
  return (
    <MobileHeader
      title="Relatório"
      subtitle={subtitle}
      back="/"
      actions={
        <>
          <IconButtonLink
            href="/relatorio?exportar"
            scroll={false}
            icon="download"
            label="Exportar relatório"
            variant="ghost"
          />
          <OpenChat
            fresh
            aria-label="Perguntar ao Guará sobre o relatório"
            className={iconButtonVariants({ variant: "ghost" })}
          >
            <Icon name="chat" />
          </OpenChat>
        </>
      }
    />
  );
}
