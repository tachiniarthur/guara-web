import { useState } from "react";

import { useDebouncedValue } from "@/hooks/use-debounced-value";

import {
  useTransactionDays,
  type TransactionDay,
  type TransactionFilters,
} from "./transactions-screen";

export type TransactionList = {
  filters: TransactionFilters;
  changeFilters: (change: Partial<TransactionFilters>) => void;
  clearFilters: () => void;
  days: TransactionDay[];
  isPending: boolean;
  hasFailed: boolean;
  /** Carregar dias anteriores; `null` quando não há mais. */
  loadMore: { onClick: () => void; isPending: boolean } | null;
};

const NO_FILTERS: TransactionFilters = { query: "", bank: null };

/** A lista de lançamentos com a busca e o banco escolhidos (os dois filtram na API). */
export function useTransactionList({
  enabled,
  initialFilters = NO_FILTERS,
}: {
  enabled: boolean;
  initialFilters?: TransactionFilters;
}): TransactionList {
  const [filters, setFilters] = useState(initialFilters);
  const settledQuery = useDebouncedValue(filters.query);
  // Apagar a busca vale na hora; só a digitação espera.
  const query = filters.query === "" ? "" : settledQuery;
  const days = useTransactionDays({ enabled, filters: { query, bank: filters.bank } });
  return {
    filters,
    changeFilters: (change) => setFilters((current) => ({ ...current, ...change })),
    clearFilters: () => setFilters(NO_FILTERS),
    days: days.data ?? [],
    isPending: days.isPending || days.isPlaceholderData,
    hasFailed: days.isError || !enabled,
    loadMore: days.hasNextPage
      ? { onClick: () => void days.fetchNextPage(), isPending: days.isFetchingNextPage }
      : null,
  };
}
