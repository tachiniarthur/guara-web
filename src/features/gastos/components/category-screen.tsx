"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock, FilterEmptyBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Panel } from "@/components/ui/panel";
import { SearchField } from "@/components/ui/search-field";
import { useSession } from "@/features/acesso/session";
import { pastMonthOrNull } from "@/lib/live-format";
import { matchesSearch } from "@/lib/text-search";

import { useCategoryScreen, type CategoryScreenData } from "../category-screen";
import { AllTransactionsLink, CategorySummary, SubcategoriesPanel } from "./category-summary";
import { TransactionDays } from "./transaction-days";

/** Uma categoria no mês (o mês vem de `?mes=`), com os dados da API. */
export function CategoryScreen({ categoryId }: { categoryId: string }) {
  return (
    // O mês do endereço só existe no navegador: a página continua gerada no build.
    <Suspense fallback={<CategoryPlaceholder />}>
      <CategoryFromUrl categoryId={categoryId} />
    </Suspense>
  );
}

function CategoryPlaceholder({ hasFailed = false }: { hasFailed?: boolean }) {
  return (
    <Page padding="detail" header={<MobileHeader title="Gastos" back="/gastos" balanced />}>
      {hasFailed ? <ErrorBlock /> : <LoadingStatus />}
    </Page>
  );
}

function CategoryFromUrl({ categoryId }: { categoryId: string }) {
  const { live } = useSession();
  const month = pastMonthOrNull(useSearchParams().get("mes"), new Date());
  const { data, isError } = useCategoryScreen(categoryId, { enabled: live, month });
  if (!data) return <CategoryPlaceholder hasFailed={isError || !live} />;
  return <CategoryBody category={data} />;
}

function CategoryBody({ category }: { category: CategoryScreenData }) {
  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title={category.name} back="/gastos" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Gastos", href: "/gastos" }, { label: category.name }]}
      />
      <DetailHeader
        title={category.name}
        subtitle={category.month.long}
        actions={
          category.budget && (
            <ButtonLink href="/alertas/tetos" variant="secondary" size="sm">
              <Icon name="edit" size={18} />
              <span>Editar teto</span>
            </ButtonLink>
          )
        }
      />

      {/* Celular: tudo em sequência. */}
      <div className="contents @tab:hidden">
        <CategorySummary category={category} />
        <SubcategoriesPanel subcategories={category.subcategories} />
        <CategoryTransactions category={category} />
      </div>

      {/* Tablet e desktop: resumo e "onde foi" lado a lado; a lista num card. */}
      <div className="hidden flex-col gap-5 @tab:flex @desk:gap-6">
        <div className="grid grid-cols-2 items-stretch gap-4 @desk:grid-cols-3 @desk:gap-5">
          <CategorySummary category={category} />
          <SubcategoriesPanel subcategories={category.subcategories} />
        </div>
        <Panel className="gap-3.5 p-5.5 @desk:hidden">
          <CategoryTransactions category={category} />
        </Panel>
        <Panel className="hidden gap-4 p-6 @desk:flex">
          <CategoryTransactions category={category} hasColumns />
        </Panel>
      </div>
    </Page>
  );
}

/** Busca e lançamentos da categoria por dia (o mês inteiro já veio na resposta). */
function CategoryTransactions({
  category,
  hasColumns = false,
}: {
  category: CategoryScreenData;
  hasColumns?: boolean;
}) {
  const [query, setQuery] = useState("");
  const days = category.days.flatMap((day) => {
    const items = day.items.filter((item) => matchesSearch(item.description, query));
    return items.length > 0 ? [{ ...day, items }] : [];
  });
  const search = (
    <SearchField
      label={`Buscar em ${category.name}`}
      size="list"
      value={query}
      onValueChange={setQuery}
    />
  );
  return (
    <>
      {hasColumns ? <div className="grid grid-cols-2 gap-4">{search}</div> : search}
      {days.length === 0 && query.trim() ? (
        <FilterEmptyBlock onClear={() => setQuery("")}>
          {`Nenhum lançamento com “${query.trim()}” em ${category.month.name}.`}
        </FilterEmptyBlock>
      ) : (
        <TransactionDays days={days} withCategory={false} hasColumns={hasColumns} />
      )}
      <AllTransactionsLink />
    </>
  );
}
