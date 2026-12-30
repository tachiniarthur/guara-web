"use client";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { EmptyStateLayout } from "@/components/ui/empty-state";
import { GuaraTip } from "@/components/ui/guara-tip";
import { GuidePanel } from "@/components/ui/guide-panel";
import type { IconRow } from "@/components/ui/icon-row-list";
import { Icon } from "@/components/ui/icon";
import { useSession } from "@/lib/session";

import { prototypeBudgetsScreen } from "../budgets-prototype";
import { useBudgetsScreen, type BudgetsScreenData } from "../budgets-screen";
import { BudgetListPanel, BudgetsSummaryCard, PreviousMonthsPanel } from "./budget-cards";

/** Tetos de gasto: com login, os da API; no protótipo, os de exemplo. */
export function BudgetsScreen() {
  const { live } = useSession();
  const { data, isError } = useBudgetsScreen({ enabled: live });
  const screen = live ? data : prototypeBudgetsScreen;
  if (!screen) {
    return (
      <Page padding="detail" header={<BudgetsMobileHeader />}>
        {isError ? <ErrorBlock /> : <LoadingStatus />}
      </Page>
    );
  }
  return screen.items.length === 0 ? <EmptyBudgets /> : <BudgetsBody screen={screen} />;
}

function BudgetsMobileHeader() {
  return <MobileHeader title="Tetos de gasto" back="/alertas" balanced />;
}

function BudgetsBreadcrumb() {
  return (
    <Breadcrumb
      className="hidden flex-wrap @tab:flex"
      items={[{ label: "Alertas", href: "/alertas" }, { label: "Tetos de gasto" }]}
    />
  );
}

function BudgetsBody({ screen }: { screen: BudgetsScreenData }) {
  const summary = <BudgetsSummaryCard summary={screen.summary} monthName={screen.month.name} />;
  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<BudgetsMobileHeader />}
    >
      <BudgetsBreadcrumb />
      <DetailHeader
        title="Tetos de gasto"
        subtitle={screen.month.long}
        actions={<NewBudgetLink />}
      />
      <div className="contents @desk:hidden">
        {summary}
        <BudgetListPanel items={screen.items} />
        <PreviousMonthsPanel months={screen.previousMonths} />
        <div className="@tab:hidden">
          <NewBudgetLink size="lg" block />
        </div>
      </div>
      <div className="hidden grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] items-stretch gap-5 @desk:grid">
        <BudgetListPanel items={screen.items} />
        <div className="flex min-w-0 flex-col gap-4">
          {summary}
          {screen.tightest && <TightestBudgetTip budget={screen.tightest} />}
          <PreviousMonthsPanel className="grow" months={screen.previousMonths} />
        </div>
      </div>
    </Page>
  );
}

function TightestBudgetTip({ budget }: { budget: NonNullable<BudgetsScreenData["tightest"]> }) {
  return (
    <GuaraTip
      named
      action={
        <ButtonLink href={`/gastos/categorias/${budget.categoryId}`} variant="secondary" size="sm">
          <span>Ver lançamentos de {budget.categoryName}</span>
        </ButtonLink>
      }
    >
      {budget.text}
    </GuaraTip>
  );
}

function NewBudgetLink({
  size = "md",
  label = "Novo teto",
  block,
}: {
  size?: "md" | "lg";
  label?: string;
  block?: boolean;
}) {
  return (
    <ButtonLink
      href="/alertas/novo-teto"
      variant="forest"
      size={size}
      block={block}
      className="text-15"
    >
      <Icon name="plus" size={18} />
      <span>{label}</span>
    </ButtonLink>
  );
}

const howItWorks: IconRow[] = [
  {
    icon: "repeat-alt",
    title: "Recomeça todo dia 1º",
    text: "O consumo zera no começo de cada mês",
  },
  {
    icon: "alert-triangle",
    title: "Avisos no caminho",
    text: "Opcional: por exemplo R$ 500 e R$ 700 num teto de R$ 1.000",
  },
  {
    icon: "check",
    title: "Um aviso de cada, por mês",
    text: "Pelo celular, por e-mail ou pelos dois",
  },
  {
    icon: "bank",
    title: "Todos os bancos juntos",
    text: "Conta crédito e débito de todas as contas conectadas",
  },
];

function EmptyBudgets() {
  return (
    <Page
      padding="detail"
      fill
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<BudgetsMobileHeader />}
    >
      <BudgetsBreadcrumb />
      <DetailHeader title="Tetos de gasto" subtitle="Nenhum teto criado" />
      <EmptyStateLayout
        icon="target"
        title="Nenhum teto ainda"
        message="Um teto avisa antes de você passar do limite que escolheu para uma categoria. Os avisos chegam uma vez por mês."
        action={<NewBudgetLink label="Criar teto" />}
        side={<GuidePanel title="Como funcionam os tetos" items={howItWorks} />}
      />
    </Page>
  );
}
