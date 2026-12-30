"use client";

import { useRouter } from "next/navigation";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { MarketField, TickerFields } from "@/components/market/asset-fields";
import { Breadcrumb, type Crumb } from "@/components/ui/breadcrumb";
import { Button, ButtonLink } from "@/components/ui/button";
import { chipClass } from "@/components/ui/chip";
import {
  AmountInput,
  Field,
  FieldHint,
  FieldLabel,
  Legend,
  MobileActionBar,
  StatTile,
  TextInput,
} from "@/components/ui/form";
import { GuaraTip } from "@/components/ui/guara-tip";
import { Icon } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";
import type { AssetQuote } from "@/hooks/use-market-assets";
import { EMPTY_VALUE, formatMoney } from "@/lib/format";
import type { AssetReference } from "@/lib/market";
import { cn } from "@/lib/utils";

import {
  TARGET_SHORTCUTS,
  getQuoteHint,
  getTargetDistance,
  getTargetHint,
  toShortcutTarget,
  type AlertDirection,
  type PriceAlertFields,
} from "../price-alert-input";
import type { PriceAlertScreenData } from "../alerts-screen";
import { usePriceAlertForm } from "../use-price-alert-form";
import { DirectionOption } from "./direction-option";

const DIRECTIONS: AlertDirection[] = ["buy", "sell"];

export type PriceAlertFormCopy = {
  title: string;
  crumbs: Crumb[];
  closeHref: string;
  submitLabel: string;
  savingLabel: string;
};

/**
 * Alerta de preço de um ativo da B3 ou dos EUA (o alvo fica na moeda do ativo). Com `alert`, o
 * ativo não muda: a pessoa edita o tipo e o alvo.
 */
export function PriceAlertForm({
  alert,
  copy,
}: {
  alert: PriceAlertScreenData | null;
  copy: PriceAlertFormCopy;
}) {
  const router = useRouter();
  const form = usePriceAlertForm({
    alert,
    onSaved: (id) => router.push(`/alertas/precos/${id}`),
  });
  const { fields, updateFields, asset, isSaving, save } = form;
  const { quote } = form.quote;
  const quoteHint = getQuoteHint(asset, form.quote);
  const saveProps = { isSaving, onSave: save, copy };
  return (
    <Page
      padding="form"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title={copy.title} close={copy.closeHref} />}
    >
      <Breadcrumb
        className="hidden @tab:flex"
        items={[{ label: "Alertas", href: "/alertas" }, ...copy.crumbs, { label: copy.title }]}
      />
      <h1 className="m-0 hidden font-display text-28 leading-[1.15] font-extrabold tracking-[-0.01em] @tab:block @desk:text-32">
        {copy.title}
      </h1>

      <div className="grid grid-cols-1 gap-4 @tab:gap-5 @desk:grid-cols-2 @desk:gap-6">
        <section className="flex min-w-0 flex-col gap-4 @tab:rounded-card @tab:border @tab:border-line @tab:bg-card @tab:p-6 @desk:gap-6 @desk:p-8">
          <form
            className="m-0 flex flex-col gap-5.5 @desk:gap-7.5"
            onSubmit={(event) => {
              event.preventDefault();
              save();
            }}
          >
            {alert ? (
              <FixedAssetField symbol={alert.symbol} hint={quoteHint} />
            ) : (
              <>
                <MarketField
                  value={fields.market}
                  onChange={(market) => updateFields({ market, target: "" })}
                />
                <TickerFields
                  asset={fields}
                  onChange={updateFields}
                  hint={quoteHint}
                  idPrefix="alerta"
                />
              </>
            )}
            <fieldset className="m-0 flex flex-col gap-2 border-none p-0">
              <Legend>Tipo de alerta</Legend>
              <div className="grid grid-cols-1 items-start gap-2.5 @tab:grid-cols-2">
                {DIRECTIONS.map((direction) => {
                  const isSelected = fields.direction === direction;
                  return (
                    <DirectionOption
                      key={direction}
                      direction={direction}
                      isSelected={isSelected}
                      checked={isSelected}
                      onChange={() => updateFields({ direction })}
                    />
                  );
                })}
              </div>
            </fieldset>
            <TargetFields fields={fields} onChange={updateFields} asset={asset} quote={quote} />
            <div role="alert" aria-live="assertive">
              {form.errorText && (
                <Note icon="alert-triangle" tone="warning">
                  {form.errorText}
                </Note>
              )}
            </div>
          </form>
          <div className="hidden justify-end gap-2.5 @desk:flex">
            <FormActions size="xl" {...saveProps} />
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-4 @tab:gap-5">
          <CurrentPriceCard asset={asset} quote={quote} target={fields.target} />
          <div className="hidden justify-end gap-2.5 @tab:flex @desk:hidden">
            <FormActions size="md" {...saveProps} />
          </div>
        </div>
      </div>

      <MobileActionBar>
        <SaveButton size="xl" isBlock {...saveProps} />
      </MobileActionBar>
    </Page>
  );
}

function FixedAssetField({ symbol, hint }: { symbol: string; hint: string }) {
  return (
    <Field>
      <FieldLabel htmlFor="alerta-ativo">Ativo</FieldLabel>
      <TextInput
        id="alerta-ativo"
        value={symbol}
        disabled
        aria-describedby="alerta-ativo-dica"
        className="font-bold"
      />
      <FieldHint id="alerta-ativo-dica">{hint}</FieldHint>
    </Field>
  );
}

/** O preço que dispara o alerta e os atalhos a partir da cotação. */
function TargetFields({
  fields: { target, direction },
  onChange,
  asset,
  quote,
}: {
  fields: PriceAlertFields;
  onChange: (changes: Partial<PriceAlertFields>) => void;
  asset: AssetReference;
  quote: AssetQuote | null;
}) {
  const { currency } = asset;
  const symbol = currency === "USD" ? "US$" : "R$";
  const priceCents = quote?.priceCents ?? null;
  const distance = getTargetDistance(target, priceCents);
  return (
    <>
      <Field>
        <FieldLabel htmlFor="alerta-gatilho">Valor-gatilho em {symbol}</FieldLabel>
        <AmountInput
          id="alerta-gatilho"
          value={target}
          onChange={(event) => onChange({ target: event.target.value })}
          placeholder={`${symbol} 0,00`}
          aria-describedby="alerta-gatilho-dica"
          className="h-16 rounded-tile text-28 @desk:h-20 @desk:text-40"
        />
        <FieldHint id="alerta-gatilho-dica">
          {distance?.description ?? getTargetHint(asset)}
        </FieldHint>
      </Field>
      <div role="group" aria-label="Atalhos de valor" className="flex gap-2">
        {TARGET_SHORTCUTS.map((percent) => (
          <button
            key={percent}
            type="button"
            disabled={!priceCents}
            onClick={() =>
              priceCents &&
              onChange({ target: toShortcutTarget({ percent, direction, priceCents, currency }) })
            }
            className={cn(chipClass(false), "disabled:opacity-50")}
          >
            {direction === "buy" ? "−" : "+"}
            {percent}%
          </button>
        ))}
      </div>
    </>
  );
}

function CurrentPriceCard({
  asset: { symbol, currency },
  quote,
  target,
}: {
  asset: AssetReference;
  quote: AssetQuote | null;
  target: string;
}) {
  const distance = getTargetDistance(target, quote?.priceCents);
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-card border border-line bg-card p-5 @desk:p-7">
      <h2 className="m-0 font-display text-18 leading-[1.25] font-bold @desk:text-22">
        {symbol ?? "Ativo"} agora
      </h2>
      <dl className="m-0 grid grid-cols-2 gap-3">
        <StatTile label="Preço agora" value={formatMoney(quote?.priceCents, currency)} />
        <StatTile
          label="Falta para o alerta"
          value={distance?.signed ?? EMPTY_VALUE}
          tone="urucum"
        />
        {currency === "USD" && (
          <StatTile label="Em reais agora" value={formatMoney(quote?.priceBrlCents, "BRL")} />
        )}
      </dl>
      <GuaraTip>
        Acompanhamos o preço a cada atualização e avisamos uma única vez quando o valor for
        atingido. Depois você decide se renova o alerta.
      </GuaraTip>
    </section>
  );
}

type SaveProps = {
  size: "md" | "xl";
  isSaving: boolean;
  onSave: () => void;
  copy: PriceAlertFormCopy;
};

function FormActions(props: SaveProps) {
  return (
    <>
      <ButtonLink
        href={props.copy.closeHref}
        variant="ghost"
        size={props.size}
        className="hover:bg-transparent"
      >
        <span>Cancelar</span>
      </ButtonLink>
      <SaveButton {...props} />
    </>
  );
}

function SaveButton({ size, isBlock, isSaving, onSave, copy }: SaveProps & { isBlock?: boolean }) {
  return (
    <Button variant="primary" size={size} block={isBlock} onClick={onSave} disabled={isSaving}>
      <Icon name="check" size={18} />
      <span>{isSaving ? copy.savingLabel : copy.submitLabel}</span>
    </Button>
  );
}
