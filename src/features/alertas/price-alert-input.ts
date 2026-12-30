import type { AssetQuoteState } from "@/hooks/use-market-assets";
import { EMPTY_VALUE, formatMoney } from "@/lib/format";
import {
  EMPTY_ASSET_CHOICE,
  US_EXCHANGES,
  type AssetChoice,
  type AssetReference,
} from "@/lib/market";
import { parseMoneyInput, toMoneyInputText } from "@/lib/money-input";

import type { PriceAlertScreenData } from "./alerts-screen";

export type AlertDirection = "buy" | "sell";

export type PriceAlertFields = AssetChoice & { direction: AlertDirection; target: string };

export const EMPTY_PRICE_ALERT_FIELDS: PriceAlertFields = {
  ...EMPTY_ASSET_CHOICE,
  direction: "buy",
  target: "",
};

/** Os campos de um alerta salvo; ao renovar um que disparou, a pessoa escolhe outro alvo. */
export function toPriceAlertFields(
  alert: Pick<PriceAlertScreenData, "symbol" | "micCode" | "direction" | "target" | "trigger">,
): PriceAlertFields {
  const exchange = US_EXCHANGES.find(({ mic }) => mic === alert.micCode);
  return {
    market: alert.micCode === null ? "b3" : "us",
    mic: exchange?.mic ?? EMPTY_ASSET_CHOICE.mic,
    ticker: alert.symbol,
    direction: alert.direction,
    target: alert.trigger ? "" : toMoneyInputText(alert.target.cents),
  };
}

/** O corpo de `POST /v1/price-alerts`. O alvo fica na moeda do ativo. */
export type PriceAlertInput = {
  symbol: string;
  micCode?: string;
  direction: AlertDirection;
  targetPriceCents: number;
};

export function readPriceAlert(
  { direction, target }: PriceAlertFields,
  { symbol, micCode }: AssetReference,
): { input: PriceAlertInput } | { error: string } {
  if (symbol === null) return { error: "Informe o ticker do ativo." };
  const targetPriceCents = parseMoneyInput(target);
  if (targetPriceCents === null) return { error: "Informe o valor-gatilho." };
  return {
    input: { symbol, ...(micCode && { micCode }), direction, targetPriceCents },
  };
}

/** Quanto falta para o alvo, enquanto a pessoa digita. `null` sem cotação ou sem alvo. */
export function getTargetDistance(
  target: string,
  priceCents: number | null | undefined,
): { signed: string; description: string } | null {
  const targetCents = parseMoneyInput(target);
  if (!priceCents || targetCents === null) return null;
  const distancePct = ((targetCents - priceCents) / priceCents) * 100;
  const amount = Math.abs(distancePct).toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  const isAbove = distancePct >= 0;
  return {
    signed: `${isAbove ? "+" : "−"}${amount}%`,
    description: `${amount}% ${isAbove ? "acima" : "abaixo"} do preço atual`,
  };
}

/** Atalhos a partir do preço atual: compra abaixo, venda acima. */
export const TARGET_SHORTCUTS = [5, 10, 20] as const;

export function toShortcutTarget({
  percent,
  direction,
  priceCents,
  currency,
}: {
  percent: number;
  direction: AlertDirection;
  priceCents: number;
  currency: AssetReference["currency"];
}): string {
  const factor = direction === "buy" ? 100 - percent : 100 + percent;
  return formatMoney(Math.round((priceCents * factor) / 100), currency);
}

/** A dica embaixo do ticker. */
export function getQuoteHint(
  { symbol, micCode, exchangeLabel }: AssetReference,
  { quote, isSearching }: AssetQuoteState,
): string {
  if (symbol === null) return "Digite o ticker (ex.: PETR4, AAPL).";
  if (isSearching) return "Buscando a cotação…";
  if (quote?.label) return `${exchangeLabel} · ${quote.label}`;
  return micCode === null
    ? "Sem cotação agora."
    : "Sem cotação agora. Ativos dos EUA dependem da liberação da sua conta.";
}

/** A dica do valor-gatilho enquanto não dá para calcular a distância. */
export function getTargetHint({ micCode }: AssetReference): string {
  return micCode === null
    ? EMPTY_VALUE
    : "O alvo fica em dólar: a variação do câmbio não dispara o alerta.";
}
