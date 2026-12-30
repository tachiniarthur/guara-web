"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import type { ScreenState } from "@/components/states/screen-state";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock, NoDataBlock, StateBlock, StateSwap } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { GuaraTip } from "@/components/ui/guara-tip";
import { Icon } from "@/components/ui/icon";
import { ListRow, RowList } from "@/components/ui/list-row";
import { Panel, PanelHeader, panelLinkClass } from "@/components/ui/panel";
import { StatTile } from "@/components/ui/stat-tile";
import { useSession } from "@/features/acesso/session";

import {
  EMPTY_TRANSACTIONS_SCREEN,
  useTransactionsScreen,
  type TransactionFilters,
  type TransactionsScreenData,
} from "../transactions-screen";
import { useTransactionList, type TransactionList } from "../use-transaction-list";
import {
  TransactionBrowser,
  TransactionSearch,
  WideTransactionBrowser,
} from "./transaction-browser";

/** Todos os lançamentos do mês. A busca e o banco escolhidos em Gastos chegam pelo endereço. */
export function TransactionsScreen() {
  return (
    // O endereço só é lido no navegador: a página continua gerada no build.
    <Suspense
      fallback={<TransactionsFrame state="carregando" screen={EMPTY_TRANSACTIONS_SCREEN} />}
    >
      <TransactionsFromUrl />
    </Suspense>
  );
}

function TransactionsFromUrl() {
  const searchParams = useSearchParams();
  return (
    <TransactionsWithFilters
      initialFilters={{
        query: searchParams.get("busca") ?? "",
        bank: searchParams.get("banco"),
      }}
    />
  );
}

function TransactionsWithFilters({ initialFilters }: { initialFilters: TransactionFilters }) {
  const { live } = useSession();
  const { data: screen, isError } = useTransactionsScreen({ enabled: live });
  const list = useTransactionList({ enabled: live, initialFilters });
  return (
    <TransactionsFrame
      screen={screen ?? EMPTY_TRANSACTIONS_SCREEN}
      list={list}
      state={screenState({
        hasFailed: !live || isError || (list.hasFailed && list.days.length === 0),
        isLoading: !screen || (list.isPending && list.days.length === 0),
        isEmpty: screen?.hasTransactions === false,
      })}
    />
  );
}

function screenState(flags: {
  hasFailed: boolean;
  isLoading: boolean;
  isEmpty: boolean;
}): ScreenState | null {
  if (flags.hasFailed) return "erro";
  if (flags.isLoading) return "carregando";
  return flags.isEmpty ? "vazio" : null;
}

/** Enquanto o endereço não foi lido: lista sem filtros nem dias. */
const IDLE_LIST: TransactionList = {
  filters: { query: "", bank: null },
  changeFilters: () => undefined,
  clearFilters: () => undefined,
  days: [],
  isPending: true,
  hasFailed: false,
  loadMore: null,
};

type SectionProps = {
  screen: TransactionsScreenData;
  list: TransactionList;
  state: ScreenState | null;
};

function TransactionsFrame({
  screen,
  state,
  list = IDLE_LIST,
}: Omit<SectionProps, "list"> & { list?: TransactionList }) {
  const isLoading = state === "carregando";
  return (
    <Page
      padding="detail"
      zoom={1.25}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Lançamentos" back="/gastos" balanced />}
    >
      {isLoading && <LoadingStatus />}
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Gastos", href: "/gastos" }, { label: "Lançamentos" }]}
      />
      <DetailHeader
        title="Todos os lançamentos"
        subtitle={screen.caption}
        actions={
          <ButtonLink href="/relatorio?exportar" variant="secondary" size="sm">
            <Icon name="arrow-down-to" size={18} />
            <span>Exportar</span>
          </ButtonLink>
        }
      />
      <Skeleton active={isLoading}>
        <NarrowTransactions screen={screen} list={list} state={state} />
        <WideTransactions screen={screen} list={list} state={state} />
      </Skeleton>
    </Page>
  );
}

/** Celular e tablet: uma lista só (no tablet, dentro de um card). */
function NarrowTransactions({ screen, list, state }: SectionProps) {
  return (
    <div className="contents @tab:flex @tab:flex-col @tab:gap-3.5 @tab:rounded-card @tab:border @tab:border-line @tab:bg-card @tab:p-5.5 @desk:hidden">
      <span className="text-14 text-mist @tab:hidden">{screen.caption}</span>
      {state === "erro" && <ErrorBlock />}
      {state === "vazio" && (
        <>
          <TransactionSearch list={list} screen={screen} />
          <NoTransactionsBlock />
        </>
      )}
      {(state === null || state === "carregando") && (
        <TransactionBrowser
          list={list}
          screen={screen}
          tiles={<MonthTiles screen={screen} valueClassName="text-17" />}
        />
      )}
    </div>
  );
}

/** Desktop: lista em duas colunas e o resumo do mês ao lado. */
function WideTransactions({ screen, list, state }: SectionProps) {
  const hasFailed = state === "erro";
  const isEmpty = state === "vazio";
  const listNotice = (hasFailed && <ErrorBlock />) || (isEmpty && <NoTransactionsBlock />);
  const compactNotice =
    (hasFailed && <ErrorBlock compact />) || (isEmpty && <NoDataBlock compact />);
  return (
    <div className="hidden grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)] items-stretch gap-5 @desk:grid">
      <Panel className="gap-4 p-6">
        {listNotice || <WideTransactionBrowser list={list} screen={screen} />}
      </Panel>
      <div className="flex min-w-0 flex-col gap-4">
        {screen.unusualNotice && <GuaraTip named>{screen.unusualNotice}</GuaraTip>}
        <Panel className="gap-3.5 p-5.5">
          <PanelHeader
            title={<span className="capitalize">{screen.month.name}</span>}
            titleClassName="text-19 tracking-normal"
          />
          <StateSwap replacement={compactNotice} className="gap-3.5">
            <MonthTiles screen={screen} valueClassName="text-19" />
            <p className="m-0 text-13 leading-[1.55] text-caption">
              Sobrou {screen.balance.formatted} até agora.
            </p>
          </StateSwap>
        </Panel>
        <TopCategoriesPanel
          screen={screen}
          notice={(hasFailed && <ErrorBlock />) || (isEmpty && <NoDataBlock />)}
        />
      </div>
    </div>
  );
}

function TopCategoriesPanel({
  screen,
  notice,
}: {
  screen: TransactionsScreenData;
  notice: ReactNode;
}) {
  return (
    <Panel className="grow gap-3.5 p-5.5">
      <PanelHeader
        title="Maiores categorias"
        subtitle={!notice && `Outros gastos somam ${screen.otherCategoriesSpent.formatted}`}
        titleClassName="text-19 tracking-normal"
        action={
          !notice && (
            <Link href="/gastos" className={panelLinkClass}>
              Gastos
              <Icon name="chevron-right" size={16} />
            </Link>
          )
        }
      />
      {notice || (
        <RowList>
          {screen.topCategories.map((category, index) => (
            <ListRow
              key={category.categoryId}
              href={`/gastos/categorias/${category.categoryId}`}
              title={category.name}
              meta={`${category.countLabel} · ${category.sharePct}%`}
              value={category.spent.formatted}
              divider={index < screen.topCategories.length - 1}
            />
          ))}
        </RowList>
      )}
    </Panel>
  );
}

/** Entrou e saiu do mês. */
function MonthTiles({
  screen,
  valueClassName,
}: {
  screen: TransactionsScreenData;
  valueClassName: string;
}) {
  return (
    <div className="grid grid-cols-2 items-stretch gap-2.5">
      <StatTile
        label="Entrou"
        value={screen.income.formatted}
        valueClassName={`${valueClassName} text-folha`}
      />
      <StatTile label="Saiu" value={screen.spent.formatted} valueClassName={valueClassName} />
    </div>
  );
}

function NoTransactionsBlock() {
  return (
    <StateBlock
      icon="wallet"
      title="Ainda sem lançamentos"
      action={
        <ButtonLink href="/onboarding/bancos" variant="forest" size="md" className="text-15">
          <span>Conectar banco</span>
        </ButtonLink>
      }
    >
      Assim que um banco for conectado, seus gastos e entradas aparecem aqui, organizados por dia.
    </StateBlock>
  );
}
