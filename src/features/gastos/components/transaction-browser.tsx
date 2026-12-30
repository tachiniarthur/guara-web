import type { ReactNode } from "react";

import { FilterEmptyBlock } from "@/components/states/state-block";
import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/search-field";

import type { TransactionFilters, TransactionsScreenData } from "../transactions-screen";
import type { TransactionList } from "../use-transaction-list";
import { BankFilter, TransactionMenus } from "./list-filters";
import { TransactionDays } from "./transaction-days";

type BrowserProps = { list: TransactionList; screen: TransactionsScreenData };

/** Celular e tablet: busca, bancos, menus, totais do mês (`tiles`) e a lista por dia. */
export function TransactionBrowser({ list, screen, tiles }: BrowserProps & { tiles: ReactNode }) {
  return (
    <>
      <TransactionSearch list={list} screen={screen} />
      {hasNoResults(list) ? (
        <NoResults list={list} monthName={screen.month.name} />
      ) : (
        <>
          <TransactionMenus month={screen.month.long} />
          {tiles}
          <TransactionDays days={list.days} hasFailed={list.hasFailed} />
          <LoadMoreButton loadMore={list.loadMore} />
        </>
      )}
    </>
  );
}

/** Desktop: busca e filtros numa linha só e os dias em duas colunas. */
export function WideTransactionBrowser({ list, screen }: BrowserProps) {
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <TransactionSearchField list={list} />
        <div className="flex items-center justify-end gap-3">
          <BankFilter
            banks={screen.banks}
            value={list.filters.bank}
            onChange={(bank) => list.changeFilters({ bank })}
            className="flex-wrap"
          />
          <TransactionMenus month={screen.month.long} className="flex-nowrap" />
        </div>
      </div>
      {hasNoResults(list) ? (
        <NoResults list={list} monthName={screen.month.name} className="grow" />
      ) : (
        <>
          <TransactionDays days={list.days} hasColumns hasFailed={list.hasFailed} />
          <LoadMoreButton loadMore={list.loadMore} />
        </>
      )}
    </>
  );
}

/** A busca e, embaixo, os bancos. */
export function TransactionSearch({ list, screen }: BrowserProps) {
  return (
    <>
      <TransactionSearchField list={list} />
      <BankFilter
        banks={screen.banks}
        value={list.filters.bank}
        onChange={(bank) => list.changeFilters({ bank })}
        className="-mr-4 overflow-hidden"
      />
    </>
  );
}

function TransactionSearchField({ list }: { list: TransactionList }) {
  return (
    <SearchField
      label="Buscar lançamento"
      size="list"
      value={list.filters.query}
      onValueChange={(query) => list.changeFilters({ query })}
    />
  );
}

function hasNoResults({ filters, days, isPending, hasFailed }: TransactionList) {
  const isFiltering = filters.query.trim() !== "" || filters.bank !== null;
  return isFiltering && days.length === 0 && !isPending && !hasFailed;
}

function NoResults({
  list,
  monthName,
  className,
}: {
  list: TransactionList;
  monthName: string;
  className?: string;
}) {
  return (
    <FilterEmptyBlock onClear={list.clearFilters} className={className}>
      {noResultsText(list.filters, monthName)}
    </FilterEmptyBlock>
  );
}

function noResultsText({ query, bank }: TransactionFilters, monthName: string) {
  const term = query.trim();
  return [
    "Nenhum lançamento",
    term && ` com “${term}”`,
    bank && ` no ${bank}`,
    monthName && ` em ${monthName}`,
    ".",
  ]
    .filter(Boolean)
    .join("");
}

function LoadMoreButton({ loadMore }: Pick<TransactionList, "loadMore">) {
  if (!loadMore) return null;
  return (
    <>
      {loadMore.hasFailed && (
        <p role="alert" className="m-0 text-14 text-urucum">
          Não deu para carregar mais lançamentos. Tente de novo.
        </p>
      )}
      <Button
        variant="secondary"
        size="md"
        block
        className="text-15"
        disabled={loadMore.isPending}
        onClick={loadMore.onClick}
      >
        <span>{loadMore.isPending ? "Carregando…" : "Carregar mais lançamentos"}</span>
      </Button>
    </>
  );
}
