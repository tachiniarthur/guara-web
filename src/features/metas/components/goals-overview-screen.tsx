"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock, StateBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { IconButtonLink } from "@/components/ui/icon-button";
import { Note } from "@/components/ui/note";
import { useSession } from "@/lib/session";
import { isPlanLimitError } from "@/lib/api";

import { PLACEHOLDER_GOALS_SCREEN } from "../goal-placeholders";
import { useGoalsScreen, type GoalsScreenData } from "../goals-screen";
import { GoalCard } from "./goal-card";
import { GoalsPlanBlock } from "./goals-plan-block";
import { GoalsSummaryCard } from "./goals-summary-card";
import { GoalsTip } from "./goals-tip";

const linkClass =
  "flex min-h-6 items-center gap-1 text-14 font-bold whitespace-nowrap text-sand underline underline-offset-3";

/** Metas: tudo da API (carregando = forma vazia; sem API = erro). */
export function GoalsOverviewScreen() {
  const { live } = useSession();
  const { data, error, isLoadingError } = useGoalsScreen({ enabled: live });
  const isOutsidePlan = isPlanLimitError(error);
  // Com o plano cheio, some o "Nova meta" e aparece o aviso.
  const canCreate = !isOutsidePlan && (data?.usage.canCreate ?? true);

  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={
        <MobileHeader
          title="Suas metas"
          back="/"
          actions={
            canCreate ? (
              <IconButtonLink href="/metas/nova" icon="plus" label="Nova meta" />
            ) : undefined
          }
        />
      }
    >
      <Breadcrumb className="hidden flex-wrap @tab:flex" items={[{ label: "Metas" }]} />
      {live && !data && !error && <LoadingStatus />}
      <DetailHeader
        title="Suas metas"
        subtitle={
          data ? `Acompanhadas pelo Guará · ${data.usage.label}` : "Acompanhadas pelo Guará"
        }
        actions={canCreate ? <NewGoalButton /> : undefined}
      />
      {data?.usage.limitNote && <PlanFullNote text={data.usage.limitNote} />}
      <GoalsContent data={data} hasFailed={!live || isLoadingError} isOutsidePlan={isOutsidePlan} />
    </Page>
  );
}

function GoalsContent({
  data,
  hasFailed,
  isOutsidePlan,
}: {
  data: GoalsScreenData | undefined;
  hasFailed: boolean;
  isOutsidePlan: boolean;
}) {
  if (isOutsidePlan) {
    return (
      <GoalsNoticeCard>
        <GoalsPlanBlock variant="forest" />
      </GoalsNoticeCard>
    );
  }
  if (hasFailed) return <ErrorBlock />;
  if (data?.goals.length === 0) return <NoGoals />;
  return (
    <Skeleton active={!data}>
      <GoalsOverview data={data ?? PLACEHOLDER_GOALS_SCREEN} />
    </Skeleton>
  );
}

/**
 * Desktop: as metas em cards largos à esquerda; o resumo, a dica do Guará e os atalhos numa
 * coluna à direita. Celular e tablet: resumo e a dica do Guará primeiro, depois as metas.
 */
function GoalsOverview({ data: { goals, summary, usage } }: { data: GoalsScreenData }) {
  return (
    <>
      <div className="flex flex-col gap-4 @desk:grid @desk:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] @desk:items-start @desk:gap-5">
        <div className="flex min-w-0 flex-col gap-4 @tab:grid @tab:grid-cols-2 @tab:items-stretch @desk:order-2 @desk:flex @desk:flex-col">
          <GoalsSummaryCard summary={summary} />
          <GoalsTip question="Como estão as minhas metas?">{summary.tip}</GoalsTip>
          <div className="hidden flex-col gap-1 @desk:flex">
            <SavedSimulationsLink />
            <Link href="/simulador/objetivo" className={linkClass}>
              Simular uma meta nova
              <Icon name="chevron-right" size={16} />
            </Link>
          </div>
        </div>
        <section aria-label="Metas" className="flex min-w-0 flex-col gap-3.5 @desk:order-1">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </section>
      </div>
      {usage.canCreate && (
        <div className="@tab:hidden">
          <NewGoalButton block />
        </div>
      )}
      <div className="flex items-center gap-2.5 @tab:justify-end @desk:hidden">
        <SavedSimulationsLink />
      </div>
    </>
  );
}

function NoGoals() {
  return (
    <>
      <GoalsNoticeCard>
        <StateBlock
          icon="target"
          title="Nenhuma meta ainda"
          action={
            <ButtonLink href="/metas/nova" variant="forest" size="md" className="text-15">
              <span>Criar primeira meta</span>
            </ButtonLink>
          }
        >
          Crie uma meta, como reserva de emergência ou viagem, e acompanhe quanto falta.
        </StateBlock>
      </GoalsNoticeCard>
      <div className="hidden items-center gap-2.5 @tab:flex @tab:justify-end">
        <SavedSimulationsLink />
      </div>
    </>
  );
}

/** O aviso que ocupa o lugar das metas: na mata no celular, num card nas outras telas. */
function GoalsNoticeCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col rounded-card border border-line-strong bg-mata p-5 @tab:min-h-[26.75rem] @tab:gap-3 @tab:rounded-[1.375rem] @tab:border-line @tab:bg-card @tab:p-4.5 @desk:min-h-75">
      {children}
    </div>
  );
}

function PlanFullNote({ text }: { text: string }) {
  return (
    <Note icon="info-lg" tone="info">
      {text} Para criar outra, exclua uma meta ou{" "}
      <Link href="/perfil/planos" className="font-bold text-sand underline">
        veja os planos
      </Link>
      .
    </Note>
  );
}

/** Botão "Nova meta" com a faixa do tucano. */
function NewGoalButton({ block }: { block?: boolean }) {
  return (
    <ButtonLink
      href="/metas/nova"
      variant="forest"
      size={block ? "lg" : "md"}
      block={block}
      className="text-15"
    >
      <Icon name="plus" size={18} />
      <span>Nova meta</span>
    </ButtonLink>
  );
}

function SavedSimulationsLink() {
  return (
    <Link href="/simulador/salvas" className={linkClass}>
      Ver simulações salvas
      <Icon name="chevron-right" size={16} />
    </Link>
  );
}
