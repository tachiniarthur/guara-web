import Form from "next/form";
import Link from "next/link";

import { ChartFit } from "@/components/charts/chart-fit";
import { ErrorBlock, StateSwap } from "@/components/states/state-block";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader, panelLinkClass } from "@/components/ui/panel";
import { SearchField } from "@/components/ui/search-field";
import { inlineLinkClass } from "@/components/ui/text-link";

import { BudgetMeter } from "../budget-meter";
import { CategoryBreakdown } from "../category-breakdown";
import { MonthForecast } from "../month-forecast";
import { RecentTransactions } from "../recent-transactions";
import type { SpendingBlockProps } from "./chart-blocks";

/** Quanto cada categoria levou do mês. */
export function CategoriesBlock({
  screen,
  hasFailed,
  month,
}: SpendingBlockProps & {
  /** Mês escolhido (`yyyy-MM`), que segue para a página da categoria; `null` = o atual. */
  month: string | null;
}) {
  const { categories } = screen;
  return (
    <Panel id="g-cat" className="gap-2 p-4 @tab:gap-4 @tab:p-5">
      <div className="mb-1 flex flex-col gap-0.5 @tab:hidden">
        <h2 className="m-0 font-display text-18 leading-[1.25] font-bold">Por categoria</h2>
        <p className="m-0 text-13 text-caption">Toque numa categoria para ver os lançamentos</p>
      </div>
      <PanelHeader
        className="hidden @tab:flex"
        title="Por categoria"
        subtitle="Clique numa categoria para ver os lançamentos"
      />
      <StateSwap replacement={hasFailed && <ErrorBlock />} className="grow gap-2 @tab:gap-4">
        {/* Pela largura do bloco (que a pessoa pode mudar), não da página. */}
        <ChartFit
          className="flex grow flex-col"
          narrow={
            <div className="flex flex-col gap-2">
              <CategoryBreakdown variant="narrow" categories={categories} month={month} />
            </div>
          }
          medium={<CategoryBreakdown variant="medium" categories={categories} month={month} />}
          wide={<CategoryBreakdown variant="wide" categories={categories} month={month} />}
        />
      </StateSwap>
    </Panel>
  );
}

/** Quantos lançamentos cabem no card em cada tela (no desktop, todos os que a API manda). */
const MOBILE_TRANSACTIONS = 4;
const TABLET_TRANSACTIONS = 5;

/** Os últimos lançamentos e a busca. */
export function TransactionsBlock({ screen, hasFailed }: SpendingBlockProps) {
  const { recentTransactions } = screen;
  return (
    <Panel id="g-lanc" className="gap-1 p-4 @tab:gap-3 @tab:p-5">
      <PanelHeader
        title={
          <>
            <span className="@tab:hidden">Últimos lançamentos</span>
            <span className="hidden @tab:inline">Lançamentos</span>
          </>
        }
        titleClassName="@max-tab:text-18 @max-tab:tracking-normal"
        action={
          !hasFailed && (
            <Link href="/gastos/lancamentos" className={panelLinkClass}>
              Ver todos
              <Icon name="chevron-right" size={16} />
            </Link>
          )
        }
      />
      <StateSwap replacement={hasFailed && <ErrorBlock />} className="grow gap-1 @tab:gap-3">
        {/* A busca vale para todos os lançamentos: abre a lista completa já filtrada. */}
        <Form action="/gastos/lancamentos" role="search" className="mt-2 mb-1 @tab:my-0">
          <SearchField
            label="Buscar lançamento"
            name="busca"
            size="sm"
            inputClassName="@max-tab:text-16"
          />
        </Form>
        <div className="@tab:hidden">
          <RecentTransactions items={recentTransactions.slice(0, MOBILE_TRANSACTIONS)} isShort />
        </div>
        <div className="hidden @tab:block @desk:hidden">
          <RecentTransactions items={recentTransactions.slice(0, TABLET_TRANSACTIONS)} />
        </div>
        <div className="hidden @desk:block">
          <RecentTransactions items={recentTransactions} />
        </div>
      </StateSwap>
    </Panel>
  );
}

/** Tetos do mês. */
export function BudgetsBlock({ screen, hasFailed }: SpendingBlockProps) {
  return (
    <Panel id="g-tetos" className="gap-5 p-4 @tab:p-5">
      <PanelHeader
        title={
          <Link href="/alertas/tetos" className={inlineLinkClass}>
            Tetos do mês
          </Link>
        }
        subtitle="Cada aviso chega uma vez por mês, somando crédito e débito"
        action={
          !hasFailed && (
            <ButtonLink href="/alertas/novo-teto" size="sm">
              <Icon name="plus" size={18} />
              <span>Novo teto</span>
            </ButtonLink>
          )
        }
      />
      <StateSwap replacement={hasFailed && <ErrorBlock />} className="grow gap-5">
        {screen.budgets.map((budget, index) => (
          // O terceiro só cabe no desktop.
          <div key={budget.id} className={index === 2 ? "hidden @desk:block" : undefined}>
            <BudgetMeter budget={budget} />
          </div>
        ))}
      </StateSwap>
    </Panel>
  );
}

/** Para onde o mês caminha (ou como fechou). */
export function ForecastBlock({ screen, hasFailed }: SpendingBlockProps) {
  const { isClosed, month } = screen;
  return (
    <Panel id="g-previsao" className="gap-4 p-4 @tab:p-5">
      <PanelHeader
        title={isClosed ? "Fechamento do mês" : "Previsão do mês"}
        subtitle={
          isClosed
            ? `Como ${month.name} fechou, comparado aos meses anteriores`
            : `No ritmo de ${month.name}, comparado aos últimos meses`
        }
      />
      <StateSwap replacement={hasFailed && <ErrorBlock />} className="grow">
        <MonthForecast forecast={screen.forecast} />
      </StateSwap>
    </Panel>
  );
}
