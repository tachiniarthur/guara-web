"use client";

import Link from "next/link";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import type { ScreenState } from "@/components/states/screen-state";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import {
  ErrorBlock,
  NoDataBlock,
  StateBlock,
  StateSwap,
  TileEmptyBlock,
  TileErrorBlock,
} from "@/components/states/state-block";
import { inlineLinkClass } from "@/components/ui/text-link";
import { GuaraTip } from "@/components/ui/guara-tip";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { BillingCalendar } from "@/features/assinaturas/components/billing-calendar";
import { SubscriptionList } from "@/features/assinaturas/components/subscription-list";
import { SubscriptionStats } from "@/features/assinaturas/components/subscription-stats";
import {
  useSubscriptionsScreen,
  type SubscriptionsScreenData,
} from "@/features/assinaturas/subscriptions-screen";
import { useSession } from "@/lib/session";

/** Assinaturas detectadas nos lançamentos, com o resumo, o calendário do mês e a dica. */
export function SubscriptionsScreen() {
  const { live } = useSession();
  const { data: screen, isLoadingError } = useSubscriptionsScreen({ enabled: live });
  const state = screenState(screen, { hasFailed: !live || isLoadingError });
  const isLoading = state === "carregando";
  const section = { state, screen };
  return (
    <Page
      padding="list"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Assinaturas" back="/gastos" />}
    >
      {isLoading && <LoadingStatus />}
      <Breadcrumb className="hidden flex-wrap @tab:flex" items={[{ label: "Assinaturas" }]} />
      <header className="hidden flex-col gap-1.5 @tab:flex">
        <h1 className="m-0 font-display text-28 leading-[1.15] font-extrabold tracking-[-0.01em] @desk:text-32">
          Assinaturas
        </h1>
        <p className="m-0 text-15 text-mist @desk:hidden">Detectadas automaticamente</p>
      </header>

      <Skeleton active={isLoading}>
        {/* O resumo em faixa no topo, em todos os tamanhos. */}
        <StatsStrip {...section} />

        {/* Celular e tablet: dica, depois a lista e o calendário. */}
        <div className="flex flex-col gap-4 @tab:gap-5 @desk:hidden">
          <SubscriptionsTip {...section} />
          <ActiveCard {...section} />
          <CalendarCard {...section} />
        </div>

        {/* Desktop: lista à esquerda (3/5), calendário e dica à direita. */}
        <div className="hidden grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-5 @desk:grid">
          <ActiveCard {...section} />
          <div className="flex min-w-0 flex-col gap-5">
            <CalendarCard {...section} />
            {/* Do tamanho do texto: esticada, a dica sobrava vazia embaixo. */}
            <SubscriptionsTip {...section} />
          </div>
        </div>
      </Skeleton>
    </Page>
  );
}

/** Erro se a API falhar (ou sem API), carregando até responder, vazio sem assinatura ativa. */
function screenState(
  screen: SubscriptionsScreenData | undefined,
  { hasFailed }: { hasFailed: boolean },
): ScreenState | null {
  if (hasFailed) return "erro";
  if (!screen) return "carregando";
  return screen.items.length === 0 ? "vazio" : null;
}

type SectionProps = {
  state: ScreenState | null;
  /** `undefined` enquanto carrega. */
  screen: SubscriptionsScreenData | undefined;
};

/** Resumo do topo (ativas, mensal, anual e média), com os estados de erro e vazio. */
function StatsStrip({ state, screen }: SectionProps) {
  return (
    <StateSwap
      replacement={tileNotice(state)}
      overlayClassName="rounded-card border border-line bg-card p-5"
    >
      <SubscriptionStats stats={screen?.stats} />
    </StateSwap>
  );
}

/** Dica do Guará a partir dos dados (maior aumento ou o peso no ano); sem dica, nada. */
function SubscriptionsTip({ state, screen }: SectionProps) {
  const tip = screen?.tip;
  if (!tip) return null;
  return (
    <StateSwap replacement={tileNotice(state)} overlayClassName="rounded-bubble bg-shade p-4">
      <GuaraTip
        action={
          <ButtonLink
            href={tip.subscriptionId ? `/assinaturas/${tip.subscriptionId}` : "/simulador/corte"}
            size="sm"
          >
            <span>{tip.subscriptionId ? "Ver assinatura" : "Simular corte"}</span>
          </ButtonLink>
        }
      >
        {tip.text}
      </GuaraTip>
    </StateSwap>
  );
}

/**
 * Tiles sem título (total e dica) no erro e no vazio: no celular e no tablet, o aviso curto
 * empilhado; no desktop, a versão em linha.
 */
function tileNotice(state: ScreenState | null) {
  if (state === "erro") {
    return (
      <>
        <TileErrorBlock className="@desk:hidden" />
        <ErrorBlock compact className="hidden @desk:flex" />
      </>
    );
  }
  if (state === "vazio") {
    return (
      <>
        <TileEmptyBlock className="@desk:hidden" />
        <NoDataBlock compact className="hidden @desk:flex" />
      </>
    );
  }
  return null;
}

function CalendarCard({ state, screen }: SectionProps) {
  const calendar = screen?.calendar;
  return (
    <Panel className="gap-3">
      <PanelHeader
        title={
          <Link href="/assinaturas/calendario" className={inlineLinkClass}>
            {calendar ? `Cobranças de ${calendar.month.name}` : "Cobranças do mês"}
          </Link>
        }
        titleClassName="text-18 tracking-normal"
      />
      <StateSwap
        replacement={(state === "erro" && <ErrorBlock />) || (state === "vazio" && <NoDataBlock />)}
        className="grow gap-3"
      >
        <BillingCalendar calendar={calendar} />
        {calendar && <span className="text-13 text-mist">{calendar.note}</span>}
      </StateSwap>
    </Panel>
  );
}

function ActiveCard({ state, screen }: SectionProps) {
  const items = screen?.items ?? [];
  return (
    <Panel className="gap-1.5">
      <PanelHeader title="Ativas" subtitle="Detectadas por valor e empresa que se repetem" />
      <StateSwap
        className="grow"
        replacement={
          (state === "erro" && <ErrorBlock />) || (state === "vazio" && <NoSubscriptionsBlock />)
        }
      >
        <div className="@tab:hidden">
          <SubscriptionList items={items} isCompact />
        </div>
        <div className="hidden @tab:block">
          <SubscriptionList items={items} />
        </div>
      </StateSwap>
    </Panel>
  );
}

function NoSubscriptionsBlock() {
  return (
    <StateBlock
      icon="repeat-alt"
      title="Nenhuma assinatura encontrada"
      action={
        <ButtonLink href="/gastos/lancamentos" size="md">
          <span>Ver lançamentos</span>
        </ButtonLink>
      }
    >
      Procuramos cobranças da mesma empresa, com o mesmo valor, todo mês. Com 2 ou 3 meses de
      lançamentos já dá para reconhecer.
    </StateBlock>
  );
}
