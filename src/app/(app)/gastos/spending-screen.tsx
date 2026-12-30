"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { AddChip, FilterChips } from "@/components/ui/filter-chips";
import { Icon } from "@/components/ui/icon";
import { useSession } from "@/features/acesso/session";
import {
  MonthlyBlock,
  PaceBlock,
  WeekdayBlock,
} from "@/features/gastos/components/blocks/chart-blocks";
import {
  BudgetsBlock,
  CategoriesBlock,
  ForecastBlock,
  TransactionsBlock,
} from "@/features/gastos/components/blocks/list-blocks";
import { MonthPicker } from "@/features/gastos/components/month-picker";
import { SPENDING_BLOCKS } from "@/features/gastos/layout";
import {
  EMPTY_SPENDING_SCREEN,
  useSpendingScreen,
  type SpendingScreenData,
} from "@/features/gastos/spending-screen";
import { useSpendingMonth } from "@/features/gastos/use-spending-month";
import { EditableGrid } from "@/features/layout/components/editable-grid";
import { EditLayoutButton, LayoutEditBar } from "@/features/layout/components/layout-edit-bar";
import { useScreenLayout } from "@/features/layout/use-screen-layout";
import { NewUserSpending } from "@/features/novo/empty-screens";
import {
  PROJECTION_MONTHS,
  usePlannedExpenses,
  useProjection,
  useSuggestions,
} from "@/features/projecao/api";
import { NextMonthsBlock } from "@/features/projecao/components/next-months-block";
import { ProjectionView } from "@/features/projecao/components/projection-view";
import { SuggestionPrompt } from "@/features/projecao/components/suggestion-prompt";

type SpendingMonth = ReturnType<typeof useSpendingMonth>;
type ScreenLayout = ReturnType<typeof useScreenLayout>;

/**
 * Gastos do mês (ou de um mês anterior, pelo seletor) e a previsão dos gastos fixos dos meses
 * seguintes, com os dados da API. Os blocos seguem o layout salvo da conta.
 */
export function SpendingScreen() {
  const { live } = useSession();
  const month = useSpendingMonth({ projectedMonths: PROJECTION_MONTHS });
  const spending = useSpendingScreen({ enabled: live, month: month.requestedMonth });
  const layout = useScreenLayout("spending", SPENDING_BLOCKS);

  if (spending.data?.hasAccounts === false) return <NewUserSpending />;
  const isCurrentMonth = !month.futureMonth && month.requestedMonth === null;
  const hasFailed = !live || spending.isError;
  return (
    <Page
      padding="list"
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={
        <MobileHeader
          title="Gastos"
          // Acima do conteúdo: o menu do mês abre por cima dele.
          className="relative z-10"
          account
          actions={
            <>
              <EditLayoutButton layout={layout} compact />
              <SpendingMonthPicker month={month}>{month.compactLabel}</SpendingMonthPicker>
            </>
          }
        />
      }
    >
      <Breadcrumb className="hidden flex-wrap @tab:flex" items={[{ label: "Gastos" }]} />
      <SpendingHeader month={month} screen={spending.data} layout={layout} />
      {month.futureMonth ? (
        <FutureMonth month={month.futureMonth} onSelect={month.selectMonth} />
      ) : (
        <MonthBlocks
          screen={spending.data ?? EMPTY_SPENDING_SCREEN}
          hasFailed={hasFailed}
          isLoading={!hasFailed && !spending.data}
          month={month}
          layout={layout}
        />
      )}
      {/* O pop-up de gasto recorrente aparece só no mês atual. */}
      {live && isCurrentMonth && <RecurringSuggestions />}
    </Page>
  );
}

function SpendingMonthPicker({ month, children }: { month: SpendingMonth; children: ReactNode }) {
  return (
    <MonthPicker
      options={month.options}
      value={month.shownMonth}
      onChange={month.selectMonth}
      className="h-11 text-14"
    >
      {children}
    </MonthPicker>
  );
}

/** Título, resumo do mês e ações (tablet e desktop). */
function SpendingHeader({
  month,
  screen,
  layout,
}: {
  month: SpendingMonth;
  screen: SpendingScreenData | undefined;
  layout: ScreenLayout;
}) {
  const monthName = month.labels.long.split(" ")[0];
  return (
    // Acima dos cards: o menu do mês abre por cima deles.
    <header className="relative z-10 hidden items-end justify-between gap-4 @tab:flex">
      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 font-display text-28 leading-[1.15] font-extrabold tracking-[-0.01em] @desk:text-32">
          Gastos
        </h1>
        <p className="m-0 text-15 text-mist">
          {monthName}
          {month.futureMonth && " · previsão dos gastos fixos"}
          {!month.futureMonth && screen && (
            <>
              {` · ${screen.expenseCountLabel}`}
              <span className="hidden @desk:inline">{` em ${screen.bankCountLabel}`}</span>
            </>
          )}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <SpendingMonthPicker month={month}>
          <span className="@desk:hidden">{month.labels.short}</span>
          <span className="hidden @desk:inline">{month.labels.long}</span>
        </SpendingMonthPicker>
        <EditLayoutButton layout={layout} className="hidden @desk:inline-flex" />
        <EditLayoutButton layout={layout} compact className="@desk:hidden" />
        <ButtonLink
          href="/alertas/novo-teto"
          size="md"
          className="hidden text-15 @desk:inline-flex"
        >
          <Icon name="plus" size={18} />
          <span>Novo teto</span>
        </ButtonLink>
      </div>
    </header>
  );
}

/** Mês com gasto real: filtros, atalhos (celular) e os blocos no layout da conta. */
function MonthBlocks({
  screen,
  hasFailed,
  isLoading,
  month,
  layout,
}: {
  screen: SpendingScreenData;
  hasFailed: boolean;
  isLoading: boolean;
  month: SpendingMonth;
  layout: ScreenLayout;
}) {
  const block = { screen, hasFailed };
  const renderBlock = (id: string) => {
    switch (id) {
      case "ritmo":
        return <PaceBlock {...block} />;
      case "meses":
        return <MonthlyBlock {...block} />;
      case "semana":
        return <WeekdayBlock {...block} />;
      case "categorias":
        return <CategoriesBlock {...block} month={month.requestedMonth} />;
      case "lancamentos":
        return <TransactionsBlock {...block} />;
      case "tetos":
        return <BudgetsBlock {...block} />;
      case "previsao":
        return <ForecastBlock {...block} />;
      case "proximos":
        return <UpcomingMonths onSelect={month.selectMonth} />;
      default:
        return null;
    }
  };
  return (
    <>
      {isLoading && <LoadingStatus />}
      <Skeleton active={isLoading}>
        <BankChips banks={screen.banks} />
      </Skeleton>
      <SectionLinks />
      <Skeleton active={isLoading}>
        <LayoutEditBar layout={layout} defs={SPENDING_BLOCKS} className="mb-4" />
        <EditableGrid
          layout={layout}
          defs={SPENDING_BLOCKS}
          renderBlock={renderBlock}
          className="@tab:gap-x-4 @tab:gap-y-5 @desk:gap-x-5 @desk:gap-y-6"
          emptyLabel="Todos os blocos estão ocultos. Reexiba algum pela barra acima."
        />
      </Skeleton>
    </>
  );
}

const ALL_BANKS = { value: "todos", label: "Todos os bancos", icon: "grid" } as const;

/** Os blocos somam todos os bancos; escolher um abre os lançamentos dele. */
function BankChips({ banks }: { banks: string[] }) {
  const router = useRouter();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <FilterChips
        label="Filtrar por banco"
        options={[ALL_BANKS, ...banks.map((bank) => ({ value: bank, label: bank }))]}
        value={ALL_BANKS.value}
        onChange={(bank) => {
          if (bank !== ALL_BANKS.value) {
            router.push(`/gastos/lancamentos?banco=${encodeURIComponent(bank)}`);
          }
        }}
        wrap
        className="@max-tab:flex-nowrap @max-tab:overflow-hidden"
        trailing={<AddChip href="/onboarding/bancos">Conectar</AddChip>}
      />
    </div>
  );
}

const sections = [
  { href: "#g-ritmo", label: "Ritmo" },
  { href: "#g-meses", label: "6 meses" },
  { href: "#g-cat", label: "Categorias" },
  { href: "#g-tetos", label: "Tetos" },
  { href: "#g-previsao", label: "Previsão" },
  { href: "#g-proximos", label: "Próximos" },
  { href: "#g-lanc", label: "Lançamentos" },
];

/** Atalhos para os blocos (celular). */
function SectionLinks() {
  return (
    <nav aria-label="Ir para" className="-mr-4 flex gap-1.5 overflow-hidden @tab:hidden">
      {sections.map((section) => (
        <a
          key={section.href}
          href={section.href}
          className="flex h-9 shrink-0 items-center rounded-full border border-line-strong px-3 text-13 font-bold whitespace-nowrap text-mist no-underline"
        >
          {section.label}
        </a>
      ))}
    </nav>
  );
}

/** A previsão dos gastos fixos (assinaturas e gastos futuros) dos próximos meses. */
function useFixedExpenses() {
  const { live } = useSession();
  const projection = useProjection({ enabled: live });
  const planned = usePlannedExpenses({ enabled: live });
  return {
    projection: projection.data,
    error: projection.isError,
    plannedCount: planned.data?.data.length ?? 0,
  };
}

function UpcomingMonths({ onSelect }: { onSelect: (month: string) => void }) {
  return <NextMonthsBlock {...useFixedExpenses()} onSelect={onSelect} />;
}

function FutureMonth({
  month,
  onSelect,
}: {
  month: string;
  onSelect: (month: string | null) => void;
}) {
  return (
    <ProjectionView
      {...useFixedExpenses()}
      month={month}
      onSelect={onSelect}
      onBackToCurrent={() => onSelect(null)}
    />
  );
}

function RecurringSuggestions() {
  const { data } = useSuggestions({ enabled: true });
  if (!data || data.data.length === 0) return null;
  return <SuggestionPrompt suggestions={data.data} />;
}
