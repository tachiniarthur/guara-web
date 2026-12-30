import { useQuery } from "@tanstack/react-query";
import * as z from "zod";

import { apiQuery } from "@/lib/api-query";
import { formatDate, formatMoney } from "@/lib/format";
import type { AssetReference } from "@/lib/market";
import { decimalToCents } from "@/lib/money-input";

import { useDebouncedValue } from "./use-debounced-value";

const QUOTE_STALE_TIME = 60_000;
const CATALOG_STALE_TIME = 10 * 60_000;

/** O campo vazio não é buscado, mas a consulta precisa de um endereço. */
const NO_SYMBOL = "";

const assetQuoteSchema = z.object({
  price: z
    .string()
    .regex(/^-?\d+(\.\d+)?$/)
    .nullable(),
  priceBrlCents: z.number().int().nullable(),
  asOf: z.string().nullable(),
});

export type AssetQuote = {
  /** Preço na moeda do ativo, em centavos. */
  priceCents: number | null;
  /** O mesmo preço em reais (ativos dos EUA). */
  priceBrlCents: number | null;
  /** "cotação às 14:30: R$ 32,10" (de outro dia, com a data); `null` sem cotação. */
  label: string | null;
};

export type AssetQuoteState = { quote: AssetQuote | null; isSearching: boolean };

/** Cotação do ativo que a pessoa está digitando (espera ela parar de digitar). */
export function useAssetQuote(
  { symbol, micCode, currency }: AssetReference,
  { enabled = true }: { enabled?: boolean } = {},
): AssetQuoteState {
  const settledSymbol = useDebouncedValue(symbol);
  const isSettled = settledSymbol === symbol;
  const query = useQuery(
    apiQuery(
      `/v1/market/assets/${encodeURIComponent(settledSymbol ?? NO_SYMBOL)}/quote${micCode ? `?mic=${micCode}` : ""}`,
      assetQuoteSchema,
      { enabled: enabled && settledSymbol !== null, staleTime: QUOTE_STALE_TIME },
    ),
  );
  const isSearching = enabled && symbol !== null && (!isSettled || query.isPending);
  if (!isSettled || !query.data) return { quote: null, isSearching };

  const { price, priceBrlCents, asOf } = query.data;
  const priceCents = price === null ? null : decimalToCents(price);
  const time = asOf ? describeQuoteTime(asOf) : "sem horário";
  const label =
    priceCents === null ? null : `cotação ${time}: ${formatMoney(priceCents, currency)}`;
  return { quote: { priceCents, priceBrlCents, label }, isSearching };
}

/** "às 14:30"; de outro dia, "de 20/10 às 09:38". */
function describeQuoteTime(asOf: string): string {
  const time = `às ${formatDate(asOf, "HH:mm")}`;
  const isToday = formatDate(asOf, "yyyy-MM-dd") === formatDate(new Date(), "yyyy-MM-dd");
  return isToday ? time : `de ${formatDate(asOf, "dd/MM")} ${time}`;
}

const assetSearchSchema = z.object({
  data: z.array(z.object({ symbol: z.string(), name: z.string(), assetType: z.string() })),
});
type CatalogAsset = z.output<typeof assetSearchSchema>["data"][number];

/** O ativo da B3 com o ticker exato, como está no catálogo. */
export type CatalogLookup =
  | { status: "idle" | "searching" | "missing" }
  | { status: "failed"; retry: () => void }
  | { status: "found"; asset: CatalogAsset };

export function useCatalogAsset(
  symbol: string | null,
  { enabled, type }: { enabled: boolean; type?: "crypto" },
): CatalogLookup {
  const settledSymbol = useDebouncedValue(symbol);
  const search = new URLSearchParams({ q: settledSymbol ?? NO_SYMBOL, limit: "5" });
  if (type) search.set("type", type);
  const { data, isError, refetch } = useQuery(
    apiQuery(`/v1/market/assets?${search.toString()}`, assetSearchSchema, {
      enabled: enabled && settledSymbol !== null,
      staleTime: CATALOG_STALE_TIME,
    }),
  );
  if (!enabled || symbol === null) return { status: "idle" };
  if (settledSymbol !== symbol) return { status: "searching" };
  if (isError) return { status: "failed", retry: () => void refetch() };
  if (!data) return { status: "searching" };
  const asset = data.data.find((candidate) => candidate.symbol === symbol);
  return asset ? { status: "found", asset } : { status: "missing" };
}
