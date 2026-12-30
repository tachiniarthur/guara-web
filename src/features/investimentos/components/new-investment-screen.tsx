"use client";

import { useRouter } from "next/navigation";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button, ButtonLink } from "@/components/ui/button";
import { Legend, MobileActionBar, FormStat } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";

import type { InvestmentPreview } from "../investment-input";
import { useNewInvestment } from "../use-new-investment";
import { FixedIncomeFields } from "./fixed-income-fields";
import { InvestmentTypePicker } from "./investment-type-picker";
import { ListedFields, getAssetHint } from "./listed-fields";

const PORTFOLIO_HREF = "/investimentos";

/** Adicionar investimento: ativo da B3 ou dos EUA, cripto ou renda fixa. */
export function NewInvestmentScreen() {
  const router = useRouter();
  const form = useNewInvestment({ onCreated: () => router.push(PORTFOLIO_HREF) });
  const actions = <FormActions isSaving={form.isSaving} onSave={form.save} />;
  return (
    <Page
      padding="form"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Adicionar investimento" close={PORTFOLIO_HREF} />}
    >
      <Breadcrumb
        className="hidden @tab:flex"
        items={[
          { label: "Investimentos", href: PORTFOLIO_HREF },
          { label: "Adicionar investimento" },
        ]}
      />
      <header className="hidden flex-col gap-1.5 @tab:flex">
        <h1 className="m-0 font-display text-28 leading-[1.15] font-extrabold tracking-[-0.01em] @desk:text-32">
          Adicionar investimento
        </h1>
        <p className="m-0 hidden text-15 text-mist @desk:block">
          Para o que não vem automaticamente pelo Open Finance
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 @tab:gap-5 @desk:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @desk:gap-6">
        <section className="flex min-w-0 flex-col @tab:gap-4 @tab:rounded-card @tab:border @tab:border-line @tab:bg-card @tab:p-6 @desk:gap-6 @desk:p-7">
          <form
            className="m-0 flex flex-col gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              form.save();
            }}
          >
            <fieldset className="m-0 flex flex-col gap-2 border-none p-0">
              <Legend className="mb-2">Tipo</Legend>
              <InvestmentTypePicker value={form.type} onChange={form.setType} />
            </fieldset>
            {form.type === "fixed_income" ? (
              <FixedIncomeFields fields={form.fixedIncome} onChange={form.updateFixedIncome} />
            ) : (
              <ListedFields
                fields={form.listed}
                onChange={form.updateListed}
                hasMarketChoice={form.type === "listed"}
                hint={getAssetHint(form.asset, form.lookup, form.quote)}
              />
            )}
            <div role="alert" aria-live="assertive">
              {form.errorText && (
                <Note icon="alert-triangle" tone="warning">
                  {form.errorText}
                </Note>
              )}
            </div>
          </form>
          <div className="hidden justify-end gap-2.5 @desk:flex">{actions}</div>
        </section>

        <div className="flex min-w-0 flex-col gap-4 @tab:gap-5 @desk:gap-4">
          <PositionPreview preview={form.preview} />
          <Note icon="info" tone="info">
            Bancos e corretoras conectados pelo Open Finance trazem as posições sozinhos. Aqui é
            para o que não chega por lá.
          </Note>
          <div className="hidden justify-end gap-2.5 @tab:flex @desk:hidden">{actions}</div>
        </div>
      </div>

      <MobileActionBar>
        <SaveButton size="xl" isSaving={form.isSaving} onSave={form.save} />
      </MobileActionBar>
    </Page>
  );
}

function PositionPreview({ preview }: { preview: InvestmentPreview }) {
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-card border border-line bg-card p-5">
      <span className="text-13 font-bold text-mist">Prévia da posição</span>
      <dl className="m-0 grid grid-cols-2 gap-3">
        <FormStat label="Custo" value={preview.cost} />
        <FormStat label="Valor agora" value={preview.value} />
        {preview.quoteInReais && (
          <FormStat label="Cotação em reais" value={preview.quoteInReais} className="col-span-2" />
        )}
      </dl>
    </section>
  );
}

type SaveProps = { isSaving: boolean; onSave: () => void };

function FormActions(props: SaveProps) {
  return (
    <>
      <ButtonLink href={PORTFOLIO_HREF} variant="ghost" size="md" className="hover:bg-transparent">
        <span>Cancelar</span>
      </ButtonLink>
      <SaveButton size="md" {...props} />
    </>
  );
}

function SaveButton({ size, isSaving, onSave }: SaveProps & { size: "md" | "xl" }) {
  return (
    <Button
      variant="primary"
      size={size}
      block={size === "xl"}
      onClick={onSave}
      disabled={isSaving}
    >
      <Icon name="check" size={18} />
      <span>{isSaving ? "Salvando…" : "Salvar investimento"}</span>
    </Button>
  );
}
