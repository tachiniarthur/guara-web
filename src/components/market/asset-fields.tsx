import { Field, FieldLabel, Legend, SelectInput, TextInput } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { MARKET_OPTIONS, US_EXCHANGES, type AssetChoice } from "@/lib/market";
import { cn } from "@/lib/utils";

const isListedExchange = (micCode: string) => US_EXCHANGES.some(({ mic }) => mic === micCode);

/** Mercado do ativo: B3 ou Estados Unidos. */
export function MarketField({
  value,
  onChange,
}: {
  value: AssetChoice["market"];
  onChange: (market: AssetChoice["market"]) => void;
}) {
  return (
    <fieldset className="m-0 flex flex-col gap-2 border-none p-0">
      <Legend>Mercado</Legend>
      <SegmentedControl
        label="Mercado"
        value={value}
        onValueChange={onChange}
        options={MARKET_OPTIONS}
      />
    </fieldset>
  );
}

/** Ticker do ativo e, nos EUA, a bolsa; embaixo, a dica (nome e cotação). */
export function TickerFields({
  asset,
  onChange,
  hint,
  idPrefix,
}: {
  asset: AssetChoice;
  onChange: (changes: Partial<AssetChoice>) => void;
  hint: string;
  idPrefix: string;
}) {
  const isAbroad = asset.market === "us";
  return (
    <>
      <div className={cn("grid grid-cols-1 items-start gap-3.5", isAbroad && "@tab:grid-cols-2")}>
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-ativo`}>Ativo</FieldLabel>
          <div className="relative">
            <span className="pointer-events-none absolute top-[0.9375rem] left-3.5 text-caption">
              <Icon name="search" />
            </span>
            <TextInput
              id={`${idPrefix}-ativo`}
              value={asset.ticker}
              onChange={(event) => onChange({ ticker: event.target.value })}
              placeholder={isAbroad ? "Ex.: AAPL" : "Ex.: PETR4"}
              autoCapitalize="characters"
              aria-describedby={`${idPrefix}-ativo-dica`}
              className="pl-11 font-bold uppercase"
            />
          </div>
        </Field>
        {isAbroad && (
          <Field>
            <FieldLabel htmlFor={`${idPrefix}-bolsa`}>Bolsa</FieldLabel>
            <SelectInput
              id={`${idPrefix}-bolsa`}
              value={asset.mic}
              onChange={(event) => onChange({ mic: event.target.value })}
            >
              {!isListedExchange(asset.mic) && <option value={asset.mic}>{asset.mic}</option>}
              {US_EXCHANGES.map(({ mic, label }) => (
                <option key={mic} value={mic}>
                  {label}
                </option>
              ))}
            </SelectInput>
          </Field>
        )}
      </div>
      <span id={`${idPrefix}-ativo-dica`} className="-mt-3 text-13 text-mist">
        {hint}
      </span>
    </>
  );
}
