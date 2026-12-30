"use client";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock, StateBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { DetailList } from "@/components/ui/detail-list";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { useSession } from "@/features/acesso/session";
import { isNotFoundError } from "@/lib/api";
import { isUuid } from "@/lib/uuid";

import {
  useAnswerAnomaly,
  useTransactionDetail,
  type TransactionDetail,
} from "../transactions-screen";
import {
  CategoryPicker,
  NoBudgetNote,
  TransactionHero,
  UnusualCheck,
  WideTransactionHero,
} from "./transaction-detail";

/** Um lançamento, com os detalhes do banco, a categoria e a pergunta da compra fora do padrão. */
export function TransactionScreen({ transactionId }: { transactionId: string }) {
  const { live } = useSession();
  const { data, error } = useTransactionDetail(transactionId, { enabled: live });
  if (data) return <TransactionBody transaction={data} />;
  const isMissing = !isUuid(transactionId) || isNotFoundError(error);
  return (
    <Page
      padding="detail"
      header={<MobileHeader title="Lançamento" back="/gastos/lancamentos" balanced />}
    >
      {isMissing ? (
        <TransactionNotFound />
      ) : error || !live ? (
        <ErrorBlock />
      ) : (
        <>
          <LoadingStatus />
          <p className="m-0 text-14 text-mist">Carregando o lançamento…</p>
        </>
      )}
    </Page>
  );
}

function TransactionNotFound() {
  return (
    <StateBlock
      icon="search"
      title="Lançamento não encontrado"
      action={
        <ButtonLink href="/gastos/lancamentos" size="md">
          <span>Ver lançamentos</span>
        </ButtonLink>
      }
    >
      O banco pode ter cancelado esta compra ou juntado com outra. Os outros lançamentos continuam
      iguais.
    </StateBlock>
  );
}

function TransactionBody({ transaction }: { transaction: TransactionDetail }) {
  const answer = useAnswerAnomaly();
  const { description, details, noBudgetNote, pendingAnomalyId } = transaction;
  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Lançamento" back="/gastos/lancamentos" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[
          { label: "Gastos", href: "/gastos" },
          { label: "Lançamentos", href: "/gastos/lancamentos" },
          { label: description },
        ]}
      />
      <DetailHeader title={description} />

      {/* Celular: tudo em sequência · tablet: valor no topo e duas colunas. */}
      <div className="contents @desk:hidden">
        <TransactionHero transaction={transaction} />
        <div className="flex flex-col gap-4 @tab:grid @tab:grid-cols-2 @tab:items-stretch">
          <div className="flex min-w-0 flex-col gap-4">
            <UnusualCheck anomalyId={pendingAnomalyId} answer={answer} />
            {noBudgetNote && (
              <div className="hidden @tab:block">
                <NoBudgetNote text={noBudgetNote} />
              </div>
            )}
            <Panel className="gap-3.5 p-4.5 @tab:grow">
              <DetailList items={details} />
            </Panel>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <CategoryPicker transaction={transaction} id="cat-m" />
            {noBudgetNote && (
              <div className="@tab:hidden">
                <NoBudgetNote text={noBudgetNote} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Desktop: três colunas. */}
      <div className="hidden grid-cols-3 items-stretch gap-5 @desk:grid">
        <div className="flex min-w-0 flex-col gap-4">
          <UnusualCheck anomalyId={pendingAnomalyId} answer={answer} />
          <Panel className="grow gap-3.5 p-6">
            <WideTransactionHero transaction={transaction} />
          </Panel>
        </div>
        <Panel className="gap-3.5 p-5.5">
          <PanelHeader title="Detalhes" titleClassName="text-19 tracking-normal" />
          <DetailList items={details} />
        </Panel>
        <CategoryPicker transaction={transaction} id="cat-d" isDesktop />
      </div>
    </Page>
  );
}
