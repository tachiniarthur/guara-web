import type { AssetQuote, CatalogLookup } from "@/hooks/use-market-assets";
import { formatMoney, todayInSaoPaulo } from "@/lib/format";
import { EMPTY_ASSET_CHOICE, toAssetReference, type AssetChoice, type UsMic } from "@/lib/market";
import {
  centsToDecimal,
  multiplyDecimalByCents,
  parseDecimalInput,
  parseMoneyInput,
} from "@/lib/money-input";

/** O que o cadastro manual aceita (o que não chega pelo Open Finance). */
export type InvestmentType = "listed" | "fixed_income" | "crypto";

/** Ativo com cotação: B3, bolsas dos EUA ou cripto. */
export type ListedFields = AssetChoice & {
  usKind: "stock" | "etf";
  quantity: string;
  averagePrice: string;
  purchasedOn: string;
};

/** Renda fixa que o cadastro manual aceita (`instrumentType` da API). */
export const FIXED_INCOME_KINDS = [
  { value: "cdb", label: "CDB" },
  { value: "lci_lca", label: "LCI/LCA" },
  { value: "treasury", label: "Tesouro Direto" },
  { value: "debenture", label: "Debênture" },
  { value: "savings", label: "Poupança" },
  { value: "pension", label: "Previdência" },
] as const;

/** Sem cotação: a pessoa informa quanto aplicou e quanto vale hoje. */
export type FixedIncomeFields = {
  kind: (typeof FIXED_INCOME_KINDS)[number]["value"];
  name: string;
  applied: string;
  current: string;
};

/** O corpo de `POST /v1/investments/positions`. */
export type InvestmentInput = Record<string, string | number>;
type ReadResult = { input: InvestmentInput } | { error: string };

export function createListedFields(): ListedFields {
  return {
    ...EMPTY_ASSET_CHOICE,
    usKind: "stock",
    quantity: "",
    averagePrice: "",
    purchasedOn: todayInSaoPaulo(),
  };
}

export const EMPTY_FIXED_INCOME_FIELDS: FixedIncomeFields = {
  kind: "cdb",
  name: "",
  applied: "",
  current: "",
};

export function readFixedIncome(fields: FixedIncomeFields): ReadResult {
  const name = fields.name.trim();
  if (!name) return { error: "Dê um nome ao investimento (ex.: CDB Banco X)." };
  const appliedCents = parseMoneyInput(fields.applied);
  if (appliedCents === null) return { error: "Informe quanto foi aplicado." };
  return {
    input: {
      instrumentType: fields.kind,
      name,
      quantity: "1",
      averagePriceCents: appliedCents,
      manualValueCents: readCurrentValue(fields) ?? appliedCents,
    },
  };
}

/** Confere o ativo cotado. `lookup`: o que o catálogo da B3 disse do ticker (só fora dos EUA). */
export function readListed(fields: ListedFields, lookup: CatalogLookup): ReadResult {
  const { symbol, micCode } = toAssetReference(fields);
  if (symbol === null) return { error: "Informe o ticker do ativo." };
  return micCode === null
    ? readB3Purchase(fields, symbol, lookup)
    : readUsPurchase(fields, symbol, micCode);
}

function readB3Purchase(fields: ListedFields, symbol: string, lookup: CatalogLookup): ReadResult {
  if (lookup.status !== "found") return { error: LOOKUP_ERRORS[lookup.status] };
  const amounts = readAmounts(fields);
  if ("error" in amounts) return amounts;
  const { quantity, averagePriceCents } = amounts;
  const instrumentType = lookup.asset.assetType;
  return { input: { instrumentType, symbol, quantity, averagePriceCents } };
}

function readUsPurchase(fields: ListedFields, symbol: string, micCode: UsMic): ReadResult {
  const amounts = readAmounts(fields);
  if ("error" in amounts) return amounts;
  const { usKind, purchasedOn } = fields;
  if (!purchasedOn) return { error: "Informe o dia da compra." };
  return {
    input: {
      instrumentType: usKind,
      symbol,
      micCode,
      quantity: amounts.quantity,
      originalAveragePrice: centsToDecimal(amounts.averagePriceCents),
      purchasedOn,
    },
  };
}

function readAmounts(
  fields: ListedFields,
): { quantity: string; averagePriceCents: number } | { error: string } {
  const quantity = parseDecimalInput(fields.quantity);
  if (quantity === null || !/[1-9]/.test(quantity)) return { error: "Informe a quantidade." };
  const averagePriceCents = parseMoneyInput(fields.averagePrice);
  if (averagePriceCents === null) return { error: "Informe o preço médio de compra." };
  return { quantity, averagePriceCents };
}

const LOOKUP_ERRORS: Record<Exclude<CatalogLookup["status"], "found">, string> = {
  idle: "Aguarde: estamos conferindo o ativo.",
  searching: "Aguarde: estamos conferindo o ativo.",
  missing: "Não encontramos esse ativo na B3.",
  failed: "Não deu para conferir o ativo agora. Tente de novo em instantes.",
};

/** Prévia enquanto a pessoa digita; a API refaz a conta ao salvar. */
export type InvestmentPreview = {
  cost: string;
  value: string;
  /** Só nos EUA: a cotação convertida. */
  quoteInReais: string | null;
};

export function previewFixedIncome(fields: FixedIncomeFields): InvestmentPreview {
  const appliedCents = parseMoneyInput(fields.applied);
  return {
    cost: formatMoney(appliedCents, "BRL"),
    value: formatMoney(readCurrentValue(fields) ?? appliedCents, "BRL"),
    quoteInReais: null,
  };
}

export function previewListed(fields: ListedFields, quote: AssetQuote | null): InvestmentPreview {
  const { currency, micCode } = toAssetReference(fields);
  const quantity = parseDecimalInput(fields.quantity);
  const total = (priceCents: number | null | undefined) =>
    formatMoney(
      quantity && priceCents ? multiplyDecimalByCents(quantity, priceCents) : null,
      currency,
    );
  return {
    cost: total(parseMoneyInput(fields.averagePrice)),
    value: total(quote?.priceCents),
    quoteInReais: micCode && formatMoney(quote?.priceBrlCents, "BRL"),
  };
}

/** `null` sem o valor de hoje: vale o aplicado, até a pessoa atualizar na página da posição. */
function readCurrentValue(fields: FixedIncomeFields): number | null {
  return parseMoneyInput(fields.current);
}
