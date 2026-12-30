import type { ReactNode } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { Breadcrumb, type Crumb } from "@/components/ui/breadcrumb";
import {
  AmountInput,
  Field,
  FieldHint,
  FieldLabel,
  MobileActionBar,
  SelectInput,
} from "@/components/ui/form";

import { BudgetPreviewCards, type BudgetPreviewState } from "./budget-preview-cards";

export type BudgetFormCopy = {
  /** Último passo do caminho. */
  name: string;
  /** Título da barra do celular. */
  mobileTitle: string;
  title: string;
  crumbs: Crumb[];
  closeHref: string;
};

/** A página do formulário de teto: campos de um lado, prévia do outro, ações no fim. */
export function BudgetFormLayout({
  copy,
  fields,
  extraFields,
  previewState,
  actions,
  mobileAction,
  onSubmit,
}: {
  copy: BudgetFormCopy;
  fields: ReactNode;
  /** Depois da prévia, no celular. */
  extraFields?: ReactNode;
  previewState: BudgetPreviewState;
  /** Botões do tablet e do desktop. */
  actions: ReactNode;
  mobileAction: ReactNode;
  onSubmit?: () => void;
}) {
  return (
    <Page
      padding="form"
      paddingClassName="pt-2 pb-27.5"
      className="gap-5 @desk:gap-6"
      header={<MobileHeader title={copy.mobileTitle} close={copy.closeHref} />}
    >
      <Breadcrumb
        className="hidden @tab:flex"
        items={[{ label: "Alertas", href: "/alertas" }, ...copy.crumbs, { label: copy.name }]}
      />
      <h1 className="m-0 hidden font-display text-28 leading-[1.15] font-extrabold tracking-[-0.01em] @tab:block">
        {copy.title}
      </h1>

      <div className="grid grid-cols-1 gap-5 @desk:grid-cols-2 @desk:gap-6">
        <section className="flex min-w-0 flex-col gap-5.5 @tab:gap-4 @tab:rounded-card @tab:border @tab:border-line @tab:bg-card @tab:p-6 @desk:gap-5">
          <form
            className="m-0 flex flex-col gap-5.5 @tab:gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit?.();
            }}
          >
            <div className="flex flex-col gap-1 @tab:hidden">
              <h1 className="m-0 font-display text-24 leading-[1.25] font-bold tracking-[-0.01em]">
                {copy.title}
              </h1>
              <p className="m-0 text-14 text-mist">
                Vale para crédito e débito de todos os bancos conectados.
              </p>
            </div>
            {fields}
            <div className="flex flex-col gap-5.5 @tab:hidden">
              <BudgetPreviewCards variant="mobile" {...previewState} />
            </div>
            {extraFields}
          </form>
          <div className="hidden justify-end gap-2.5 @desk:flex">{actions}</div>
        </section>

        <div className="hidden min-w-0 flex-col gap-5 @tab:flex @desk:gap-4">
          <div className="flex flex-col gap-5 @desk:hidden">
            <BudgetPreviewCards variant="tablet" {...previewState} />
          </div>
          <div className="hidden grow flex-col gap-4 @desk:flex">
            <BudgetPreviewCards variant="desktop" {...previewState} />
          </div>
          <div className="flex justify-end gap-2.5 @desk:hidden">{actions}</div>
        </div>
      </div>

      <MobileActionBar>{mobileAction}</MobileActionBar>
    </Page>
  );
}

/** Categoria e período. O teto é sempre mensal. */
export function BudgetCategoryFields({
  categories,
  categoryId,
  isDisabled,
  placeholder,
  onChange,
}: {
  categories: readonly { id: string; name: string }[];
  categoryId: string;
  isDisabled?: boolean;
  placeholder?: string;
  onChange: (categoryId: string) => void;
}) {
  const selectClass = "text-17 @max-tab:pr-3.5 @tab:text-15";
  return (
    <div className="grid grid-cols-1 items-start gap-5.5 @tab:grid-cols-2 @tab:gap-3.5 @desk:gap-5">
      <Field>
        <FieldLabel htmlFor="teto-categoria">Categoria</FieldLabel>
        <SelectInput
          id="teto-categoria"
          value={categoryId}
          disabled={isDisabled}
          onChange={(event) => onChange(event.target.value)}
          className={selectClass}
          chevronClassName="hidden @tab:block"
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {categories.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectInput>
      </Field>
      <Field>
        <FieldLabel htmlFor="teto-periodo">Período</FieldLabel>
        <SelectInput id="teto-periodo" className={selectClass} chevronClassName="hidden @tab:block">
          <option>Mensal, recomeça todo dia 1</option>
        </SelectInput>
      </Field>
    </div>
  );
}

export function BudgetLimitField({
  value,
  averageHint,
  onChange,
}: {
  value: string;
  /** "Sua média nos últimos 3 meses: R$ 910". */
  averageHint: string | null;
  onChange: (value: string) => void;
}) {
  return (
    <Field>
      <FieldLabel htmlFor="teto-valor">
        <span className="@tab:hidden">Teto mensal</span>
        <span className="hidden @tab:inline">Teto</span>
      </FieldLabel>
      <AmountInput
        id="teto-valor"
        value={value}
        placeholder="R$ 0,00"
        onChange={(event) => onChange(event.target.value)}
        aria-describedby="teto-valor-dica"
        className="h-16 text-30 @tab:rounded-tile @tab:text-28"
      />
      <FieldHint id="teto-valor-dica">
        {averageHint}
        <span className="hidden @tab:inline">{averageHint && ". "}Vale para crédito e débito.</span>
      </FieldHint>
    </Field>
  );
}
