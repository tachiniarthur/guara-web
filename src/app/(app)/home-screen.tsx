"use client";

import { MobileHeader } from "@/components/layout/mobile-header";
import { ShowValuesButton } from "@/components/layout/privacy-toggle";
import { Page, PageTitle } from "@/components/layout/page";
import {
  CardAction,
  CardBody,
  ScreenStateProvider,
} from "@/components/states/screen-state-context";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { Icon } from "@/components/ui/icon";
import { IconButtonLink } from "@/components/ui/icon-button";
import { Card, CardHeader } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { TextLink } from "@/components/ui/text-link";
import { CategoryBudgetList } from "@/features/inicio/components/category-budget-list";
import { NewUserHome } from "@/features/inicio/components/new-user-home";
import { HomeOverviewCard } from "@/features/inicio/components/overview-cards";
import { PendingCard } from "@/features/inicio/components/pending-card";
import { RecentTransactions } from "@/features/inicio/components/recent-transactions";
import { SummaryCard } from "@/features/inicio/components/summary-card";
import { useSession } from "@/lib/session";
import { useHomeScreen } from "@/features/inicio/home-screen";
import { useCurrentUser } from "@/hooks/use-current-user";
import { greeting, withFirstName } from "@/lib/greeting";
import { monthLabels } from "@/lib/months";
import { capitalize } from "@/lib/text";
import { formatDate } from "@/lib/format";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EditableGrid } from "@/features/layout/components/editable-grid";
import { EditLayoutButton } from "@/features/layout/components/edit-layout-button";
import { LayoutEditBar } from "@/features/layout/components/layout-edit-bar";
import { useScreenLayout } from "@/features/layout/use-screen-layout";

import { HOME_BLOCKS } from "./home-blocks";

/**
 * Início: resumo do mês, visão geral e detalhes, com os dados da API. Quem ainda não conectou
 * banco vê os primeiros passos.
 */
export function HomeScreen() {
  const { live } = useSession();
  const home = useHomeScreen({ enabled: live });
  const layout = useScreenLayout("home", HOME_BLOCKS);
  const user = useCurrentUser();
  if (home.data && !home.data.hasAccounts) return <NewUserHome />;
  // Carregando até a API responder; erro se alguma rota falhar (ou se a API não está configurada).
  const state = home.isLoadingError || !live ? "erro" : home.data ? null : "carregando";
  const loading = state === "carregando";
  const screen = home.data;
  const unreadNotifications = screen?.unreadNotifications ?? user.unreadNotifications;
  // Enquanto a API responde: o mês e a data de hoje, sem contar pendências.
  const now = new Date();
  const month = screen?.month ?? monthLabels(now);
  const today =
    screen?.dateLabel ?? capitalize(formatDate(now, "EEEE, d 'de' MMMM").replace("-feira", ""));
  /** Seção sem nenhum bloco à vista some fora da edição (na edição, mostra onde ficaria). */
  const sectionShown = (group: string) =>
    layout.editing ||
    layout.blocks.some(
      (b) => !b.hidden && HOME_BLOCKS.some((def) => def.id === b.id && def.group === group),
    );
  const renderBlock = (id: string) => {
    switch (id) {
      case "resumo":
        return (
          <SummaryCard
            className="@desk:min-h-[18.75rem]"
            summary={screen?.summary}
            cashFlow={screen?.cashFlow}
          />
        );
      case "pendencias":
        return (
          <PendingCard className="@desk:min-h-[18.75rem]" pendingItems={screen?.pendingItems} />
        );
      case "investimentos":
      case "cobrancas":
      case "metas":
      case "alertas":
        return <HomeOverviewCard id={id} overview={screen?.overview} />;
      case "categorias":
        return (
          <Card className="gap-3.5">
            <CardHeader
              title="Gastos por categoria"
              action={
                <CardAction>
                  <TextLink href="/alertas/novo-teto">Ajustar tetos</TextLink>
                </CardAction>
              }
            />
            <CardBody className="grow">
              <CategoryBudgetList items={screen?.categoryBudgets ?? []} />
            </CardBody>
          </Card>
        );
      case "lancamentos":
        return (
          <Card className="gap-2.5">
            <CardHeader
              title="Últimos lançamentos"
              action={
                <CardAction>
                  <TextLink href="/gastos">Ver todos</TextLink>
                </CardAction>
              }
            />
            <CardBody className="grow">
              <RecentTransactions items={screen?.recentTransactions ?? []} />
            </CardBody>
          </Card>
        );
      default:
        return null;
    }
  };
  return (
    <ScreenStateProvider state={state}>
      <Page
        header={
          <MobileHeader
            variant="brand"
            account
            actions={
              <>
                <ShowValuesButton variant="icon" />
                <IconButtonLink
                  href="/notificacoes"
                  icon="bell"
                  label={`Notificações, ${unreadNotifications} novas`}
                  variant="ghost"
                />
              </>
            }
          />
        }
        className="gap-6.5 md:gap-7 lg:gap-6.5 lg:text-16"
      >
        <Breadcrumb className="hidden flex-wrap @tab:flex" items={[]} />
        {loading && <LoadingStatus />}
        <header className="flex flex-wrap items-end justify-between gap-4 @desk:flex-nowrap @desk:gap-6">
          <PageTitle
            title={
              // Enquanto a API responde, já com o nome de quem entrou.
              screen?.greeting ?? `${withFirstName(greeting(now), user.firstName)}.`
            }
            subtitle={<TodaySubtitle today={today} pendingCount={screen?.pendingItems.length} />}
          />

          <div className="flex w-full items-center justify-between gap-2.5 @tab:w-auto @tab:justify-start @tab:gap-3">
            <span className="flex h-12 items-center gap-2 rounded-full border border-line-strong bg-card px-3.5 text-15 font-semibold whitespace-nowrap @tab:px-4.5">
              <Icon name="calendar" size={18} className="hidden @tab:block" />
              <span className="@tab:hidden">{month.short}</span>
              <span className="hidden @tab:inline">{month.long}</span>
            </span>
            <ShowValuesButton variant="pill" className="hidden @tab:flex" />
            <EditLayoutButton layout={layout} className="hidden h-12 @desk:inline-flex" />
            <EditLayoutButton layout={layout} compact className="h-12 @desk:hidden" />
            <IconButtonLink
              href="/notificacoes"
              icon="bell"
              label={`Notificações, ${unreadNotifications} novas`}
              size="lg"
              className="hidden @tab:inline-flex"
            />
          </div>
        </header>

        <LayoutEditBar layout={layout} defs={HOME_BLOCKS} />

        {sectionShown("resumo") && (
          <section aria-labelledby="sec-resumo" className="flex min-h-0 flex-col gap-3.5">
            <SectionHeader
              id="sec-resumo"
              title={`Resumo de ${month.name}`}
              subtitle="Como está o seu mês"
              aside={
                screen?.updatedLabel && (
                  <span className="text-13 text-caption">{screen.updatedLabel}</span>
                )
              }
            />
            <Skeleton active={loading}>
              <EditableGrid
                layout={layout}
                defs={HOME_BLOCKS}
                group="resumo"
                renderBlock={renderBlock}
                emptyLabel="Os blocos desta seção estão ocultos."
              />
            </Skeleton>
          </section>
        )}

        {sectionShown("visao") && (
          <section aria-labelledby="sec-visao" className="flex min-h-0 flex-col gap-3.5">
            <SectionHeader
              id="sec-visao"
              title="Visão geral"
              subtitle="Seus investimentos, cobranças, metas e alertas"
            />
            <Skeleton active={loading}>
              <EditableGrid
                layout={layout}
                defs={HOME_BLOCKS}
                group="visao"
                renderBlock={renderBlock}
                emptyLabel="Os blocos desta seção estão ocultos."
              />
            </Skeleton>
          </section>
        )}

        {sectionShown("detalhes") && (
          <section aria-labelledby="sec-detalhes" className="flex min-h-0 flex-col gap-3.5">
            <SectionHeader
              id="sec-detalhes"
              title={`Detalhes de ${month.name}`}
              subtitle="Para onde foi o dinheiro"
              aside={<TextLink href="/relatorio">Relatório completo</TextLink>}
            />
            <Skeleton active={loading}>
              <EditableGrid
                layout={layout}
                defs={HOME_BLOCKS}
                group="detalhes"
                renderBlock={renderBlock}
                emptyLabel="Os blocos desta seção estão ocultos."
              />
            </Skeleton>
          </section>
        )}
      </Page>
    </ScreenStateProvider>
  );
}

/** A data de hoje e quantas pendências há; enquanto a API responde (sem contagem), só a data. */
function TodaySubtitle({ today, pendingCount }: { today: string; pendingCount?: number }) {
  if (pendingCount === undefined) return today;
  if (pendingCount === 0) return `${today} · nada precisa da sua atenção.`;
  return (
    <>
      {today} ·{" "}
      <strong className="text-sand">
        {pendingCount === 1 ? "1 item" : `${pendingCount} itens`}
      </strong>{" "}
      {pendingCount === 1 ? "precisa" : "precisam"} da sua atenção.
    </>
  );
}
