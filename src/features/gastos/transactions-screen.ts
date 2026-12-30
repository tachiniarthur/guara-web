import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { z } from "zod";

import type {
  TransactionDaysDtoOutput,
  TransactionDetailScreenDtoOutput,
  TransactionsScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zTransactionDaysDtoOutput,
  zTransactionDetailScreenDtoOutput,
  zTransactionsScreenDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiRequest } from "@/lib/api";
import { apiKey, apiQuery, invalidateApi, type ApiPath } from "@/lib/api-query";
import { NO_AMOUNT } from "@/lib/format";
import { isUuid } from "@/lib/uuid";

export type TransactionsScreenData = TransactionsScreenDtoOutput;
export type TransactionDay = TransactionDaysDtoOutput["days"][number];
export type TransactionRow = TransactionDay["items"][number];
export type TransactionDetail = TransactionDetailScreenDtoOutput;

const TRANSACTIONS_SCREEN_PATH = "/v1/screens/transactions";
/** Maior busca que a API aceita. */
const MAX_QUERY_LENGTH = 60;
const DAYS_STALE_TIME = 60_000;

/** O resumo do mês ao lado da lista (totais, maiores categorias, bancos). */
export function useTransactionsScreen({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(TRANSACTIONS_SCREEN_PATH, zTransactionsScreenDtoOutput, { enabled }));
}

/** Enquanto a API responde: a forma da tela, sem lançamentos nem números. */
export const EMPTY_TRANSACTIONS_SCREEN: TransactionsScreenData = {
  hasTransactions: true,
  month: { name: "", short: "", long: "" },
  caption: "",
  banks: [],
  income: NO_AMOUNT,
  spent: NO_AMOUNT,
  balanceLabel: "Sobrou —",
  topCategories: [],
  otherCategoriesSpent: NO_AMOUNT,
  unusualNotice: null,
};

export type TransactionFilters = {
  query: string;
  /** Nome do banco; `null` = todos. */
  bank: string | null;
};

/** Endereço da lista por dia com os filtros. */
export function transactionDaysPath({ query, bank }: TransactionFilters): ApiPath {
  const params = new URLSearchParams();
  const term = query.trim().slice(0, MAX_QUERY_LENGTH);
  if (term) params.set("q", term);
  if (bank) params.set("bank", bank);
  const search = params.toString();
  return `${TRANSACTIONS_SCREEN_PATH}/days${search ? `?${search}` : ""}`;
}

/** Os lançamentos do mês por dia, uma página por vez, com a busca e o banco feitos na API. */
export function useTransactionDays({
  enabled,
  filters,
}: {
  enabled: boolean;
  filters: TransactionFilters;
}) {
  const path = transactionDaysPath(filters);
  return useInfiniteQuery({
    queryKey: apiKey(path),
    queryFn: ({ pageParam, signal }) => {
      const separator = path.includes("?") ? "&" : "?";
      const cursor = pageParam ? `${separator}cursor=${encodeURIComponent(pageParam)}` : "";
      return apiRequest(`${path}${cursor}`, zTransactionDaysDtoOutput, { signal });
    },
    initialPageParam: "",
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    select: ({ pages }) => mergeDays(pages.flatMap((page) => page.days)),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: DAYS_STALE_TIME,
  });
}

/** Junta o dia que continuou na página seguinte (o total já é o do dia inteiro). */
export function mergeDays(days: TransactionDay[]): TransactionDay[] {
  const merged: TransactionDay[] = [];
  for (const day of days) {
    const last = merged.at(-1);
    if (last?.date === day.date) {
      merged[merged.length - 1] = { ...last, items: [...last.items, ...day.items] };
    } else {
      merged.push(day);
    }
  }
  return merged;
}

/** Um lançamento, com os detalhes do banco e a categoria. Só id de verdade vira chamada. */
export function useTransactionDetail(id: string, { enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery(`${TRANSACTIONS_SCREEN_PATH}/${id}`, zTransactionDetailScreenDtoOutput, {
      enabled: enabled && isUuid(id),
    }),
  );
}

/** Troca a categoria do lançamento (e, se pedido, das próximas compras na mesma loja). */
export function useUpdateTransactionCategory(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ categoryId, applyToFuture }: { categoryId: string; applyToFuture: boolean }) =>
      apiRequest(`/v1/transactions/${encodeURIComponent(id)}`, z.unknown(), {
        method: "PATCH",
        body: { categoryId, applyToFuture },
      }),
    // Categoria muda os totais de Gastos, do Início e dos tetos.
    onSuccess: () => invalidateApi(client),
  });
}

/** Responde à compra fora do padrão ("Fui eu" ou "Não reconheço"). */
export function useAnswerAnomaly() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, recognized }: { id: string; recognized: boolean }) =>
      apiRequest(`/v1/anomalies/${encodeURIComponent(id)}`, z.unknown(), {
        method: "PATCH",
        body: { status: recognized ? "recognized" : "not_recognized" },
      }),
    onSuccess: () => invalidateApi(client, "/v1/anomalies", "/v1/notifications", "/v1/dashboard"),
  });
}
