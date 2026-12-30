import type { ReactNode } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb, type Crumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { IconButtonLink } from "@/components/ui/icon-button";

import { getSimulator, type SimulationKind } from "../simulators";
import { SimulatorNav } from "./simulator-nav";

/** Aposentadoria é a tela inicial do módulo; as outras abas ficam abaixo dela. */
function getCrumbs(kind: SimulationKind): Crumb[] {
  return kind === "retirement"
    ? [{ label: "Simulador" }]
    : [{ label: "Simulador", href: "/simulador" }, { label: getSimulator(kind).label }];
}

/** Cabeçalho e abas do Simulador, com o conteúdo da aba. */
export function SimulatorFrame({ kind, children }: { kind: SimulationKind; children: ReactNode }) {
  return (
    <Page
      padding="list"
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={
        <MobileHeader
          title="Simulador"
          back="/investimentos"
          actions={
            <IconButtonLink href="/simulador/salvas" icon="clock" label="Simulações salvas" />
          }
        />
      }
    >
      <Breadcrumb className="hidden flex-wrap @tab:flex" items={getCrumbs(kind)} />
      <header className="hidden items-end justify-between gap-4 @tab:flex">
        <div className="flex flex-col gap-1.5">
          <h1 className="m-0 font-display text-34 leading-[1.15] font-bold tracking-[-0.01em]">
            Simulador
          </h1>
          <p className="m-0 text-15 text-mist">{getSimulator(kind).subtitle}</p>
        </div>
        <ButtonLink href="/simulador/salvas" variant="secondary" size="sm" className="text-14">
          <Icon name="clock" size={18} />
          <span>Simulações salvas</span>
        </ButtonLink>
      </header>
      <SimulatorNav current={kind} />
      {children}
    </Page>
  );
}

/** Antes da primeira resposta: carregando ou o erro. */
export function SimulatorPending({ error }: { error: Error | null }) {
  if (error) return <ErrorBlock />;
  return (
    <>
      <LoadingStatus />
      <p className="m-0 text-14 text-mist">Carregando os seus números…</p>
    </>
  );
}

/**
 * Molde das três simulações. Desktop: premissas ao lado do resultado, três cards de detalhe e o
 * fechamento ao lado da conversa. Tablet e celular: resultado primeiro, tudo empilhado.
 */
export function SimulatorLayout({
  premises,
  result,
  details: [first, second, third],
  closing,
  questions,
}: {
  premises: ReactNode;
  result: ReactNode;
  details: [ReactNode, ReactNode, ReactNode];
  closing: ReactNode;
  questions: ReactNode;
}) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 @tab:gap-5 @desk:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div className="order-last grid @desk:order-none">{premises}</div>
        {result}
      </div>
      <div className="grid grid-cols-1 gap-4 @tab:grid-cols-2 @tab:gap-x-4 @tab:gap-y-5 @desk:grid-cols-3 @desk:gap-5">
        {first}
        {second}
        <div className="grid @tab:col-span-2 @desk:col-span-1">{third}</div>
      </div>
      <div className="grid grid-cols-1 gap-4 @tab:gap-5 @desk:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        {closing}
        {questions}
      </div>
    </>
  );
}
