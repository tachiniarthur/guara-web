"use client";

import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { Suspense } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button, ButtonLink } from "@/components/ui/button";
import { DialogText, UrlDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { ListRow, RowList } from "@/components/ui/list-row";
import { Panel, PanelHeader, panelLinkClass } from "@/components/ui/panel";
import { Tag } from "@/components/ui/tag";
import { useSession } from "@/features/acesso/session";
import { isNotFoundError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { isUuid } from "@/lib/uuid";

import { findPrototypeBudget } from "../budgets-prototype";
import { useBudgetDetail, useRemoveBudget, type BudgetDetailData } from "../budgets-screen";
import { BudgetHighlightCard, BudgetHistoryChart } from "./budget-cards";

const BUDGETS_HREF = "/alertas/tetos";

/** Um teto: com login, o da API (`id` do teto); no protótipo, o de exemplo. */
export function BudgetDetailScreen({ id }: { id: string }) {
  const { live } = useSession();
  const { data, error } = useBudgetDetail(id, { enabled: live });
  const detail = live ? data : findPrototypeBudget(id);
  if (detail) {
    return (
      <>
        <BudgetDetailBody detail={detail} />
        <Suspense>
          <DeleteBudgetDialog detail={detail} isLive={live} />
        </Suspense>
      </>
    );
  }
  if (!live || !isUuid(id) || isNotFoundError(error)) notFound();
  return (
    <Page padding="detail" header={<MobileHeader title="Teto" back={BUDGETS_HREF} balanced />}>
      {error ? <ErrorBlock /> : <LoadingStatus />}
    </Page>
  );
}

function BudgetDetailBody({ detail }: { detail: BudgetDetailData }) {
  const { budget, month } = detail;
  const title = `Teto de ${budget.categoryName}`;
  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title={title} back={BUDGETS_HREF} balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[
          { label: "Alertas", href: "/alertas" },
          { label: "Tetos de gasto", href: BUDGETS_HREF },
          { label: budget.categoryName },
        ]}
      />
      <DetailHeader
        title={title}
        subtitle={month.long}
        actions={<BudgetActions budgetId={budget.id} />}
      />

      <div className="contents @tab:hidden">
        <BudgetHighlightCard detail={detail} />
        <BudgetActions budgetId={budget.id} />
        <HistoryPanel history={detail.history} />
        <NoticesPanel notices={detail.notices} />
        <CountedTransactionsPanel detail={detail} />
      </div>

      <div className="hidden flex-col gap-5 @tab:flex @desk:hidden">
        <BudgetHighlightCard detail={detail} />
        <div className="grid grid-cols-2 items-stretch gap-4">
          <div className="flex min-w-0 flex-col gap-4">
            <HistoryPanel history={detail.history} />
            <NoticesPanel notices={detail.notices} className="grow" />
          </div>
          <CountedTransactionsPanel detail={detail} />
        </div>
      </div>

      <div className="hidden flex-col gap-6 @desk:flex">
        <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-stretch gap-5">
          <BudgetHighlightCard detail={detail} />
          <NoticesPanel notices={detail.notices} />
        </div>
        <div className="grid grid-cols-2 items-stretch gap-5">
          <HistoryPanel history={detail.history} chartWidth={420} />
          <CountedTransactionsPanel detail={detail} />
        </div>
      </div>
    </Page>
  );
}

function BudgetActions({ budgetId }: { budgetId: string }) {
  const href = `${BUDGETS_HREF}/${budgetId}`;
  return (
    <div className="flex items-center gap-2">
      <ButtonLink href={`${href}/editar`} variant="secondary" size="sm">
        <Icon name="edit" size={18} />
        <span>Editar teto</span>
      </ButtonLink>
      <ButtonLink href={`${href}?excluir`} scroll={false} variant="danger-outline" size="sm">
        <Icon name="trash" size={18} />
        <span>Excluir</span>
      </ButtonLink>
    </div>
  );
}

function HistoryPanel({
  history,
  chartWidth,
}: {
  history: BudgetDetailData["history"];
  chartWidth?: number;
}) {
  return (
    <Panel className="gap-3.5 p-5.5">
      <PanelHeader
        title="Últimos 6 meses"
        subtitle={history.subtitle}
        titleClassName="text-18 tracking-normal"
      />
      <BudgetHistoryChart history={history} width={chartWidth} />
      <p className="m-0 text-12 leading-[1.55] text-caption">{history.footnote}</p>
    </Panel>
  );
}

function NoticesPanel({
  notices,
  className,
}: {
  notices: BudgetDetailData["notices"];
  className?: string;
}) {
  return (
    <Panel className={cn("gap-3.5 p-5.5", className)}>
      <PanelHeader
        title="Avisos"
        subtitle="Cada aviso chega uma única vez por mês"
        titleClassName="text-18 tracking-normal"
      />
      <RowList>
        {notices.map((notice, index) => (
          <ListRow
            key={notice.title}
            title={notice.title}
            meta={notice.detail}
            value={<NoticeTag isSent={notice.isSent} />}
            divider={index < notices.length - 1}
          />
        ))}
      </RowList>
    </Panel>
  );
}

function NoticeTag({ isSent }: { isSent: boolean }) {
  if (!isSent) {
    return (
      <Tag tone="neutral" status>
        Aguardando
      </Tag>
    );
  }
  return (
    <Tag tone="folha" status>
      <Icon name="check" size={14} strokeWidth={2} />
      Enviado
    </Tag>
  );
}

function CountedTransactionsPanel({ detail }: { detail: BudgetDetailData }) {
  const { countLabel, items } = detail.countedTransactions;
  return (
    <Panel className="gap-3.5 p-5.5">
      <PanelHeader
        title="Lançamentos que contaram"
        subtitle={countLabel}
        titleClassName="text-18 tracking-normal"
        action={
          <Link href={`/gastos/categorias/${detail.budget.categoryId}`} className={panelLinkClass}>
            Ver todos
            <Icon name="chevron-right" size={16} />
          </Link>
        }
      />
      <RowList>
        {items.map((item) => (
          <ListRow
            key={item.id}
            href={`/gastos/lancamentos/${item.id}`}
            title={item.description}
            meta={item.detail}
            value={item.amount.formatted}
          />
        ))}
      </RowList>
    </Panel>
  );
}

function DeleteBudgetDialog({ detail, isLive }: { detail: BudgetDetailData; isLive: boolean }) {
  const { budget } = detail;
  const router = useRouter();
  const remove = useRemoveBudget(budget.id);
  const goToBudgets = () => router.replace(BUDGETS_HREF);
  const confirm = () => {
    // No protótipo não há o que apagar: só volta para a lista.
    if (isLive) remove.mutate(undefined, { onSuccess: goToBudgets });
    else goToBudgets();
  };
  return (
    <UrlDialog
      param="excluir"
      title={`Excluir o teto de ${budget.categoryName}?`}
      actions={
        <>
          <ButtonLink
            href={`${BUDGETS_HREF}/${budget.id}`}
            scroll={false}
            variant="ghost"
            size="md"
            className="text-15"
          >
            <span>Cancelar</span>
          </ButtonLink>
          <Button
            variant="danger"
            size="md"
            className="text-15"
            disabled={remove.isPending || remove.isSuccess}
            onClick={confirm}
          >
            <Icon name="trash" size={18} />
            <span>Excluir teto</span>
          </Button>
        </>
      }
    >
      <DialogText>
        {`${stoppedNoticesText(budget.marks.map((mark) => mark.amount.formatted))} O histórico do teto some, mas seus lançamentos de ${budget.categoryName} não mudam.`}
      </DialogText>
      {remove.isError && (
        <p role="alert" className="m-0 text-13 text-urucum">
          {remove.error.message}
        </p>
      )}
    </UrlDialog>
  );
}

/** "Os avisos de R$ 500, R$ 700 e R$ 1.000 param." */
function stoppedNoticesText(amounts: string[]) {
  if (amounts.length < 2) return `O aviso de ${amounts.join("")} para.`;
  return `Os avisos de ${amounts.slice(0, -1).join(", ")} e ${amounts.at(-1)} param.`;
}
