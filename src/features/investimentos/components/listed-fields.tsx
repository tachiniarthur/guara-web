import { MarketField, TickerFields } from "@/components/market/asset-fields";
import { Field, FieldHint, FieldLabel, Legend, TextInput } from "@/components/ui/form";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { AssetQuoteState, CatalogLookup } from "@/hooks/use-market-assets";
import { todayInSaoPaulo } from "@/lib/format";
import type { AssetReference } from "@/lib/market";

import type { ListedFields as Fields } from "../investment-input";

const US_KIND_OPTIONS: { value: Fields["usKind"]; label: string }[] = [
  { value: "stock", label: "Ação" },
  { value: "etf", label: "ETF" },
];

/**
 * Ativo com cotação: da B3 ou dos EUA (preço médio em US$ e dia da compra, porque o valor em reais
 * usa o dólar desse dia).
 */
export function ListedFields({
  fields,
  onChange,
  hasMarketChoice,
  hint,
}: {
  fields: Fields;
  onChange: (changes: Partial<Fields>) => void;
  /** Cripto só tem um mercado. */
  hasMarketChoice: boolean;
  hint: string;
}) {
  const isAbroad = fields.market === "us";
  return (
    <>
      {hasMarketChoice && (
        <MarketField
          value={fields.market}
          onChange={(market) => onChange({ market, averagePrice: "" })}
        />
      )}
      <TickerFields asset={fields} onChange={onChange} hint={hint} idPrefix="investimento" />
      {isAbroad && (
        <fieldset className="m-0 flex flex-col gap-2 border-none p-0">
          <Legend>O ativo é</Legend>
          <SegmentedControl
            label="Tipo do ativo dos EUA"
            value={fields.usKind}
            onValueChange={(usKind) => onChange({ usKind })}
            options={US_KIND_OPTIONS}
          />
        </fieldset>
      )}
      <div className="grid grid-cols-1 items-start gap-3.5 @tab:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="investimento-quantidade">Quantidade</FieldLabel>
          <TextInput
            id="investimento-quantidade"
            value={fields.quantity}
            onChange={(event) => onChange({ quantity: event.target.value })}
            inputMode="decimal"
            placeholder="Ex.: 10"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="investimento-preco">
            Preço médio de compra {isAbroad ? "em US$" : ""}
          </FieldLabel>
          <TextInput
            id="investimento-preco"
            value={fields.averagePrice}
            onChange={(event) => onChange({ averagePrice: event.target.value })}
            inputMode="decimal"
            placeholder={isAbroad ? "US$ 0,00" : "R$ 0,00"}
          />
        </Field>
      </div>
      {isAbroad && (
        <Field>
          <FieldLabel htmlFor="investimento-data">Data da compra</FieldLabel>
          <TextInput
            id="investimento-data"
            type="date"
            value={fields.purchasedOn}
            max={todayInSaoPaulo()}
            onChange={(event) => onChange({ purchasedOn: event.target.value })}
            aria-describedby="investimento-data-dica"
          />
          <FieldHint id="investimento-data-dica">
            O preço médio em reais usa o dólar desse dia (fechamento PTAX).
          </FieldHint>
        </Field>
      )}
    </>
  );
}

/** A dica embaixo do ticker: exemplos, a busca em andamento ou o nome e a cotação do ativo. */
export function getAssetHint(
  { symbol, micCode, exchangeLabel }: AssetReference,
  lookup: CatalogLookup,
  { quote, isSearching }: AssetQuoteState,
): string {
  const isAbroad = micCode !== null;
  if (symbol === null) {
    return isAbroad ? "Ex.: AAPL na Nasdaq, VOO na NYSE Arca." : "Ex.: PETR4, HGLG11, BOVA11.";
  }
  if (isSearching || lookup.status === "searching") return "Buscando a cotação…";
  if (isAbroad) {
    const withoutQuote = "sem cotação agora (ativos dos EUA dependem da liberação da sua conta)";
    return `${exchangeLabel} · ${quote?.label ?? withoutQuote}`;
  }
  return `${describeLookup(lookup)} · ${quote?.label ?? "sem cotação agora"}`;
}

function describeLookup(lookup: CatalogLookup): string {
  if (lookup.status === "found") return lookup.asset.name;
  if (lookup.status === "failed") return "Não deu para conferir o ativo agora";
  return "Não encontramos esse ativo na B3";
}
