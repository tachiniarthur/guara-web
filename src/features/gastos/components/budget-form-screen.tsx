"use client";

import { notFound, useRouter } from "next/navigation";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Button, ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";
import { isNotFoundError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { isUuid } from "@/lib/uuid";

import { useBudgetForm, useBudgetOptions, type EditedBudget } from "../budget-form";
import { findPrototypeBudget } from "../budgets-prototype";
import { useBudgetDetail } from "../budgets-screen";
import {
  BudgetCategoryFields,
  BudgetFormLayout,
  BudgetLimitField,
  type BudgetFormCopy,
} from "./budget-form-layout";
import { PrototypeBudgetForm } from "./prototype-budget-form";

const BUDGETS_HREF = "/alertas/tetos";

const NEW_BUDGET_COPY: BudgetFormCopy = {
  name: "Novo teto",
  mobileTitle: "Novo teto de gasto",
  title: "Quanto você quer gastar, no máximo?",
  crumbs: [],
  closeHref: "/alertas",
};

function getEditCopy({ id, categoryName }: { id: string; categoryName: string }): BudgetFormCopy {
  return {
    name: "Editar teto",
    mobileTitle: "Editar teto",
    title: `Editar teto de ${categoryName}`,
    crumbs: [
      { label: "Tetos de gasto", href: BUDGETS_HREF },
      { label: categoryName, href: `${BUDGETS_HREF}/${id}` },
    ],
    closeHref: `${BUDGETS_HREF}/${id}`,
  };
}

/** Novo teto: com login, cria pela API; no protótipo, o formulário de exemplo. */
export function NewBudgetScreen() {
  const { live } = useSession();
  const options = useBudgetOptions({ enabled: live });
  if (!live) return <PrototypeBudgetForm copy={NEW_BUDGET_COPY} submitLabel="Salvar teto" />;
  return (
    <BudgetForm
      copy={NEW_BUDGET_COPY}
      edited={null}
      categories={options.data?.categories}
      hasCategoriesFailed={options.isLoadingError}
      submitLabel="Salvar teto"
    />
  );
}

/** Edição do valor de um teto (a categoria não muda). */
export function EditBudgetScreen({ id }: { id: string }) {
  const { live } = useSession();
  const { data, error } = useBudgetDetail(id, { enabled: live });
  const budget = (live ? data : findPrototypeBudget(id))?.budget;
  if (budget && !live) {
    return <PrototypeBudgetForm copy={getEditCopy(budget)} submitLabel="Salvar alterações" />;
  }
  if (budget) {
    const { categoryId, categoryName, exactLimit } = budget;
    return (
      <BudgetForm
        copy={getEditCopy(budget)}
        edited={{ id, categoryId, limitCents: exactLimit.cents }}
        categories={[{ id: categoryId, name: categoryName }]}
        submitLabel="Salvar alterações"
      />
    );
  }
  if (!live || !isUuid(id) || isNotFoundError(error)) notFound();
  return (
    <Page
      padding="form"
      header={<MobileHeader title="Editar teto" close={`${BUDGETS_HREF}/${id}`} />}
    >
      {error ? <ErrorBlock /> : <LoadingStatus />}
    </Page>
  );
}

function BudgetForm({
  copy,
  edited,
  categories,
  hasCategoriesFailed = false,
  submitLabel,
}: {
  copy: BudgetFormCopy;
  edited: EditedBudget;
  /** `undefined` enquanto carregam. */
  categories: { id: string; name: string }[] | undefined;
  hasCategoriesFailed?: boolean;
  submitLabel: string;
}) {
  const router = useRouter();
  const form = useBudgetForm({ edited, onSaved: (id) => router.push(`${BUDGETS_HREF}/${id}`) });
  const hasNoCategoryLeft = categories?.length === 0;
  const submitButton = (size: "md" | "xl") => (
    <Button
      variant="primary"
      size={size}
      block={size === "xl"}
      onClick={form.save}
      disabled={form.isSaving || hasNoCategoryLeft}
    >
      <Icon name="check" size={18} />
      <span>{form.isSaving ? "Salvando…" : submitLabel}</span>
    </Button>
  );
  return (
    <BudgetFormLayout
      copy={copy}
      onSubmit={form.save}
      fields={
        <>
          <BudgetCategoryFields
            categories={categories ?? []}
            categoryId={form.categoryId}
            isDisabled={edited !== null}
            placeholder={edited ? undefined : "Escolha a categoria"}
            onChange={form.setCategoryId}
          />
          <BudgetLimitField
            value={form.limit}
            averageHint={form.preview?.averageHint ?? null}
            onChange={form.setLimit}
          />
          <div role="alert" aria-live="assertive">
            {form.errorText && (
              <Note icon="alert-triangle" tone="warning">
                {form.errorText}
              </Note>
            )}
          </div>
        </>
      }
      previewState={{
        preview: form.preview,
        hasFailed: form.hasPreviewFailed || hasCategoriesFailed,
        emptyText: getEmptyText({ hasNoCategoryLeft, hasCategory: form.categoryId !== "" }),
      }}
      actions={
        <>
          <ButtonLink
            href={copy.closeHref}
            variant="ghost"
            size="md"
            className="hover:bg-transparent"
          >
            <span>Cancelar</span>
          </ButtonLink>
          {submitButton("md")}
        </>
      }
      mobileAction={submitButton("xl")}
    />
  );
}

function getEmptyText({
  hasNoCategoryLeft,
  hasCategory,
}: {
  hasNoCategoryLeft: boolean;
  hasCategory: boolean;
}): string {
  if (hasNoCategoryLeft) return "Todas as categorias de gasto já têm teto.";
  if (hasCategory) return "Buscando seus gastos na categoria…";
  return "Escolha a categoria para ver seus gastos nos últimos meses.";
}
