"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { OFFLINE_NOTE, parseScreenState, type ScreenState } from "@/components/states/screen-state";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import {
  ErrorBlock,
  FilterEmptyBlock,
  NoDataBlock,
  StateBlock,
  StateSwap,
} from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { inlineLinkClass } from "@/components/ui/text-link";
import { useSession } from "@/features/acesso/session";
import {
  useAlertsScreen,
  type AlertHistoryItem,
  type AlertsScreenData,
} from "@/features/alertas/alerts-screen";
import { AlertHistoryList } from "@/features/alertas/components/alert-history-list";
import { PriceAlertList } from "@/features/alertas/components/price-alert-list";
import { prototypeAlerts } from "@/features/alertas/prototype";
import { prototypeBudgetsScreen } from "@/features/gastos/budgets-prototype";
import { BudgetMeter } from "@/features/gastos/components/budget-meter";

type AlertsData = Omit<AlertsScreenData, "history"> & { history: AlertHistoryItem[] };

/** Avisos do histórico que cabem no celular. */
const MOBILE_HISTORY_ITEMS = 3;

/** Enquanto a API responde: os cards guardam o lugar, sem números. */
const EMPTY_ALERTS: AlertsData = {
  shortCaption: "",
  caption: "",
  budgets: [],
  priceAlerts: [],
  history: [],
};

/** `estado`: estados do protótipo (`?estado=`), abertos pela prévia (ver `src/proxy.ts`). */
export function AlertsScreen({ estado }: { estado?: string }) {
  const { live } = useSession();
  const { data, isError } = useAlertsScreen({ enabled: live });
  if (live) {
    return <AlertsBody alerts={data ?? EMPTY_ALERTS} state={liveState(data, isError)} />;
  }
  return (
    <AlertsBody
      alerts={{ ...prototypeAlerts, budgets: prototypeBudgetsScreen.items }}
      state={parseScreenState(estado)}
    />
  );
}

/** Carregando até a API responder; vazio sem teto nem alerta. */
function liveState(data: AlertsData | undefined, hasFailed: boolean): ScreenState | null {
  if (!data) return hasFailed ? "erro" : "carregando";
  return data.budgets.length === 0 && data.priceAlerts.length === 0 ? "vazio" : null;
}

type SectionProps = { alerts: AlertsData; state: ScreenState | null };

function AlertsBody({ alerts, state }: SectionProps) {
  const isLoading = state === "carregando";
  return (
    <Page
      padding="list"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Alertas" back="/" />}
    >
      <Breadcrumb className="hidden flex-wrap @tab:flex" items={[{ label: "Alertas" }]} />
      {isLoading && <LoadingStatus />}
      <header className="hidden items-end justify-between gap-4 @tab:flex">
        <div className="flex flex-col gap-1.5">
          <h1 className="m-0 font-display text-28 leading-[1.15] font-extrabold tracking-[-0.01em] @desk:text-32">
            Alertas
          </h1>
          <p className="m-0 text-15 text-mist">
            <span className="@desk:hidden">{alerts.shortCaption}</span>
            <span className="hidden @desk:inline">{alerts.caption}</span>
          </p>
        </div>
        <div className="hidden items-center gap-2 @desk:flex">
          <NewBudgetLink className="text-15" />
          <NewPriceAlertLink label="Novo alerta de preço" className="text-15" />
        </div>
      </header>

      <Skeleton active={isLoading}>
        <div className="grid grid-cols-2 gap-2 @tab:flex @tab:gap-2.5 @desk:hidden">
          <NewBudgetLink className="@tab:text-15" />
          <NewPriceAlertLink label="Alerta de preço" variant="secondary" className="@tab:hidden" />
          <NewPriceAlertLink
            label="Novo alerta de preço"
            className="hidden text-15 @tab:inline-flex"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 @tab:grid-cols-2 @desk:gap-5">
          <BudgetsPanel alerts={alerts} state={state} />
          <PriceAlertsPanel alerts={alerts} state={state} />
        </div>
        <HistoryPanel alerts={alerts} state={state} />
      </Skeleton>
    </Page>
  );
}

function BudgetsPanel({ alerts, state }: SectionProps) {
  return (
    <Panel className="gap-5.5 p-4 @tab:gap-5 @tab:p-5">
      <PanelHeader
        className="-mb-2 @tab:mb-0"
        title={
          <Link href="/alertas/tetos" className={inlineLinkClass}>
            Tetos do mês
          </Link>
        }
        subtitle={panelNote(state, "Cada aviso chega uma vez por mês, somando crédito e débito")}
        titleClassName="@max-tab:text-18 @max-tab:tracking-normal"
        action={
          hasContent(state) && (
            <ButtonLink href="/alertas/novo-teto" size="sm" className="hidden @tab:inline-flex">
              <Icon name="plus" size={18} />
              <span>Novo teto</span>
            </ButtonLink>
          )
        }
      />
      <StateSwap
        replacement={panelNotice(state, <NoDataBlock />)}
        className="grow gap-5.5 @tab:gap-5"
      >
        {alerts.budgets.map((budget) => (
          <BudgetMeter key={budget.id} budget={budget} />
        ))}
      </StateSwap>
    </Panel>
  );
}

function PriceAlertsPanel({ alerts, state }: SectionProps) {
  const isFilterEmpty = state === "vazio-filtro";
  // No celular este é o card maior: o convite para criar fica nele.
  const emptyNotice = (
    <>
      <NoAlertsBlock className="@tab:hidden" />
      <NoDataBlock className="hidden @tab:flex" />
    </>
  );
  return (
    <Panel className="gap-1 p-4 @tab:p-5">
      <PanelHeader
        title="Alertas de preço"
        subtitle={panelNote(state, "Aviso por notificação e e-mail")}
        titleClassName="@max-tab:text-18"
        action={
          hasContent(state) &&
          !isFilterEmpty && (
            <ButtonLink href="/alertas/novo-preco" size="sm">
              <Icon name="plus" size={18} />
              <span>Novo</span>
            </ButtonLink>
          )
        }
      />
      <StateSwap
        replacement={
          isFilterEmpty ? (
            <FilterEmptyBlock>
              Nenhum alerta de preço pausado. Todos os seus estão ativos.
            </FilterEmptyBlock>
          ) : (
            panelNotice(state, emptyNotice)
          )
        }
        className="grow"
      >
        <PriceAlertList items={alerts.priceAlerts} />
      </StateSwap>
    </Panel>
  );
}

function HistoryPanel({ alerts, state }: SectionProps) {
  // No tablet e no desktop este é o card maior: o convite para criar fica nele.
  const emptyNotice = (
    <>
      <NoDataBlock className="@tab:hidden" />
      <NoAlertsBlock className="hidden @tab:flex" />
    </>
  );
  return (
    <Panel className="gap-1.5">
      <PanelHeader
        title="Histórico de avisos"
        subtitle={panelNote(state, "Cada aviso de teto chega só uma vez por mês")}
        titleClassName="@max-tab:text-18"
      />
      <StateSwap replacement={panelNotice(state, emptyNotice)} className="grow">
        <div className="@tab:hidden">
          <AlertHistoryList items={alerts.history.slice(0, MOBILE_HISTORY_ITEMS)} isStacked />
        </div>
        <div className="hidden @tab:block">
          <AlertHistoryList items={alerts.history} />
        </div>
      </StateSwap>
    </Panel>
  );
}

/** Sem dados (erro ou vazio), os cards perdem o botão do canto. */
const hasContent = (state: ScreenState | null) => state !== "erro" && state !== "vazio";

function panelNote(state: ScreenState | null, text: string): ReactNode {
  return state === "sem-internet" ? <span className="text-tucano">{OFFLINE_NOTE}</span> : text;
}

/** Bloco no lugar do conteúdo de um card, quando a tela não tem o que mostrar. */
function panelNotice(state: ScreenState | null, emptyNotice: ReactNode): ReactNode {
  if (state === "erro") return <ErrorBlock />;
  return state === "vazio" ? emptyNotice : null;
}

function NoAlertsBlock({ className }: { className?: string }) {
  return (
    <StateBlock
      icon="alert-triangle"
      title="Nenhum alerta ainda"
      className={className}
      action={
        <ButtonLink href="/alertas/novo-teto" variant="forest" size="md" className="text-15">
          <span>Novo teto</span>
        </ButtonLink>
      }
    >
      Crie um teto para uma categoria ou um alerta de preço para uma ação, FII, ETF ou cripto.
    </StateBlock>
  );
}

function NewBudgetLink({ className }: { className?: string }) {
  return (
    <ButtonLink href="/alertas/novo-teto" size="md" className={className}>
      <Icon name="plus" size={18} />
      <span>Novo teto</span>
    </ButtonLink>
  );
}

function NewPriceAlertLink({
  label,
  variant = "primary",
  className,
}: {
  label: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  return (
    <ButtonLink href="/alertas/novo-preco" variant={variant} size="md" className={className}>
      <Icon name="plus" size={18} />
      <span>{label}</span>
    </ButtonLink>
  );
}
