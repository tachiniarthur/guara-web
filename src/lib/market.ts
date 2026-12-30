/* Mercados que o Guará cota: a B3 e as bolsas dos EUA. */

export type Market = "b3" | "us";

export const MARKET_OPTIONS: { value: Market; label: string }[] = [
  { value: "b3", label: "Brasil (B3)" },
  { value: "us", label: "Estados Unidos" },
];

/** Bolsas dos EUA que cotamos, com o nome que a pessoa conhece (MIC ISO 10383). */
export const US_EXCHANGES = [
  { mic: "XNAS", label: "Nasdaq" },
  { mic: "XNYS", label: "NYSE" },
  { mic: "ARCX", label: "NYSE Arca" },
  { mic: "BATS", label: "Cboe" },
  { mic: "XASE", label: "NYSE American" },
] as const;

/**
 * Como a pessoa indica o ativo num formulário. `mic` é uma bolsa de `US_EXCHANGES` ou, ao editar
 * algo salvo antes, a que veio da API.
 */
export type AssetChoice = { market: Market; mic: string; ticker: string };

export const EMPTY_ASSET_CHOICE: AssetChoice = { market: "b3", mic: "XNAS", ticker: "" };

/** O ativo escolhido, pronto para a API. `symbol: null` enquanto o texto não parece um ticker. */
export type AssetReference = {
  symbol: string | null;
  /** Bolsa dos EUA; `null` na B3. */
  micCode: string | null;
  exchangeLabel: string;
  currency: "BRL" | "USD";
};

export function toAssetReference({ market, mic, ticker }: AssetChoice): AssetReference {
  const symbol = normalizeTicker(ticker);
  if (market === "b3") return { symbol, micCode: null, exchangeLabel: "B3", currency: "BRL" };
  const exchange = US_EXCHANGES.find((option) => option.mic === mic);
  return { symbol, micCode: mic, exchangeLabel: exchange?.label ?? mic, currency: "USD" };
}

const TICKER_PATTERN = /^[A-Z0-9^.-]{1,20}$/;

/** Ticker em maiúsculas, ou `null` enquanto não parece um ticker. */
export function normalizeTicker(text: string): string | null {
  const ticker = text.trim().toUpperCase();
  return TICKER_PATTERN.test(ticker) ? ticker : null;
}
