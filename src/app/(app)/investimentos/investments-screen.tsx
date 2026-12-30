"use client";

import Link from "next/link";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { ShowValuesButton } from "@/components/layout/privacy-toggle";
import type { ScreenState } from "@/components/states/screen-state";
import {
  CardAction,
  CardBody,
  CardNote,
  ScreenStateProvider,
} from "@/components/states/screen-state-context";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { IconButtonLink } from "@/components/ui/icon-button";
import { Panel, PanelHeader, panelLinkClass } from "@/components/ui/panel";
import { useSession } from "@/lib/session";
import { PLACEHOLDER_ALLOCATION } from "@/features/alocacao/allocation-placeholders";
import { AllocationCard } from "@/features/alocacao/components/allocation-card";
import { ProfileLink } from "@/features/alocacao/components/profile-link";
import { PriceAlertList } from "@/features/alertas/components/price-alert-list";
import { BelongingsCard } from "@/features/investimentos/components/belongings-card";
import { DuplicatesNote } from "@/features/investimentos/components/duplicates-note";
import { PortfolioCard } from "@/features/investimentos/components/portfolio-card";
import { PositionsSection } from "@/features/investimentos/components/positions-section";
import { WorldCard } from "@/features/investimentos/components/world-card";
import { PLACEHOLDER_PORTFOLIO } from "@/features/investimentos/investments-placeholders";
import {
  useInvestmentsScreen,
  type InvestmentsScreenData,
} from "@/features/investimentos/investments-screen";
import {
  usePerformanceState,
  type PerformanceState,
} from "@/features/investimentos/use-performance-state";
import { NewUserInvestments } from "@/features/investimentos/components/new-user-investments";
import { cn } from "@/lib/utils";

type Variant = "desktop" | "tablet" | "mobile";

/** No tablet, só os primeiros alertas de preço. */
const TABLET_ALERT_COUNT = 2;

const PLACEHOLDER: InvestmentsScreenData = {
  ...PLACEHOLDER_PORTFOLIO,
  isEmpty: false,
  duplicatesNote: null,
  allocation: PLACEHOLDER_ALLOCATION,
};

/** Investimentos: carteira, alocação, exposição por país, bens, alertas de preço e posições. */
export function InvestmentsScreen() {
  const { live } = useSession();
  const { data, isLoadingError } = useInvestmentsScreen({ enabled: live });
  const performance = usePerformanceState({ enabled: live });
  if (data?.isEmpty) {
    return <NewUserInvestments profileLabel={data.allocation.profile?.label ?? null} />;
  }
  const state = getScreenState({ hasFailed: !live || isLoadingError, hasData: Boolean(data) });
  const isLoading = state === "carregando";
  const screen = data ?? PLACEHOLDER;
  return (
    <ScreenStateProvider state={state}>
      <Page
        padding="list"
        className="gap-4 lg:px-10 @tab:gap-5 @desk:gap-6"
        header={<InvestmentsMobileHeader />}
      >
        <Breadcrumb className="hidden flex-wrap @tab:flex" items={[{ label: "Investimentos" }]} />
        {isLoading && <LoadingStatus />}
        {screen.duplicatesNote && <DuplicatesNote text={screen.duplicatesNote} />}
        <InvestmentsHeader
          updatedLabel={screen.updatedLabel}
          profile={data ? data.allocation.profile : null}
        />
        <Skeleton active={isLoading}>
          <MobileLayout screen={screen} performance={performance} />
          <TabletLayout screen={screen} performance={performance} />
          <DesktopLayout screen={screen} performance={performance} />
        </Skeleton>
      </Page>
    </ScreenStateProvider>
  );
}

function getScreenState({
  hasFailed,
  hasData,
}: {
  hasFailed: boolean;
  hasData: boolean;
}): ScreenState | null {
  if (hasFailed) return "erro";
  return hasData ? null : "carregando";
}

function InvestmentsMobileHeader() {
  return (
    <MobileHeader
      title="Investimentos"
      account
      actions={
        <>
          <ShowValuesButton variant="icon" />
          <IconButtonLink
            href="/investimentos/novo"
            icon="plus"
            label="Adicionar investimento"
            variant="ghost"
          />
        </>
      }
    />
  );
}

function InvestmentsHeader({
  updatedLabel,
  profile,
}: {
  updatedLabel: string;
  profile: InvestmentsScreenData["allocation"]["profile"];
}) {
  return (
    <header className="hidden items-end justify-between gap-4 @tab:flex">
      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 font-display text-28 leading-[1.15] font-extrabold tracking-[-0.01em] @desk:text-32">
          Investimentos
        </h1>
        <p className="m-0 text-15 text-mist">
          {updatedLabel}
          <span className="hidden @desk:inline">
            {" "}
            · posições dos bancos conectados e cadastradas por você
          </span>
        </p>
      </div>
      <div className="flex items-center gap-2">
        <ShowValuesButton variant="pill" />
        <ProfileLink
          profile={profile}
          isLong
          className="flex h-[2.875rem] items-center gap-2 rounded-full border border-line-strong bg-card px-3.5 text-14 whitespace-nowrap text-sand no-underline"
        />
        <ButtonLink
          href="/investimentos/novo"
          size="md"
          className="hidden text-15 @desk:inline-flex"
        >
          <Icon name="plus" size={18} />
          <span>Adicionar</span>
        </ButtonLink>
        <ButtonLink
          href="/simulador"
          variant="primary"
          size="md"
          className="hidden text-15 @desk:inline-flex"
        >
          <Icon name="simulator" size={18} />
          <span>Simular cenário</span>
        </ButtonLink>
      </div>
    </header>
  );
}

type LayoutProps = { screen: InvestmentsScreenData; performance: PerformanceState };

function MobileLayout({ screen, performance }: LayoutProps) {
  const { portfolio, allocation } = screen;
  return (
    <div className="flex flex-col gap-4 @tab:hidden">
      <p className="m-0 text-13 text-caption">
        {screen.updatedLabel} · posições dos bancos conectados e cadastradas por você
      </p>
      <PortfolioCard
        portfolio={portfolio}
        performance={performance}
        profileLink={
          <ProfileLink
            profile={allocation.profile}
            className="flex min-h-8 items-center gap-1 text-13 text-sand"
          />
        }
        variant="mobile"
      />
      <AllocationCard allocation={allocation} variant="mobile" />
      <WorldCard exposure={screen.exposure} variant="mobile" />
      <BelongingsCard
        belongings={screen.belongings}
        total={portfolio.belongings.formatted}
        compact
      />
      <PriceAlertsCard alerts={screen.priceAlerts} variant="mobile" />
      <PositionsSection
        positions={screen.positions}
        total={portfolio.invested.formatted}
        variant="mobile"
      />
    </div>
  );
}

function TabletLayout({ screen, performance }: LayoutProps) {
  const { portfolio } = screen;
  return (
    <div className="hidden flex-col gap-5 @tab:flex @desk:hidden">
      <div className="flex gap-2.5">
        <ButtonLink href="/investimentos/novo" size="md" className="text-15">
          <Icon name="plus" size={18} />
          <span>Adicionar investimento</span>
        </ButtonLink>
        <ButtonLink href="/simulador" variant="primary" size="md" className="text-15">
          <Icon name="simulator" size={18} />
          <span>Simular cenário</span>
        </ButtonLink>
      </div>
      <div className="grid grid-cols-2 items-stretch gap-4">
        <PortfolioCard portfolio={portfolio} performance={performance} variant="tablet" />
        <AllocationCard allocation={screen.allocation} variant="tablet" />
      </div>
      <WorldCard exposure={screen.exposure} variant="tablet" />
      <BelongingsCard belongings={screen.belongings} total={portfolio.belongings.formatted} />
      <PriceAlertsCard alerts={screen.priceAlerts.slice(0, TABLET_ALERT_COUNT)} variant="tablet" />
      <PositionsSection
        positions={screen.positions}
        total={portfolio.invested.formatted}
        variant="tablet"
      />
    </div>
  );
}

function DesktopLayout({ screen, performance }: LayoutProps) {
  const { portfolio } = screen;
  return (
    <div className="hidden flex-col gap-6 @desk:flex">
      <div className="grid grid-cols-2 gap-5">
        <PortfolioCard portfolio={portfolio} performance={performance} variant="desktop" />
        <AllocationCard allocation={screen.allocation} variant="desktop" />
      </div>
      <div className="flex flex-col gap-5">
        <PositionsSection
          positions={screen.positions}
          total={portfolio.invested.formatted}
          variant="desktop"
        />
        <div className="grid grid-cols-2 items-stretch gap-6">
          <div className="flex min-w-0 flex-col gap-6">
            <BelongingsCard belongings={screen.belongings} total={portfolio.belongings.formatted} />
            <PriceAlertsCard alerts={screen.priceAlerts} variant="desktop" />
          </div>
          <WorldCard exposure={screen.exposure} variant="desktop" />
        </div>
      </div>
    </div>
  );
}

function PriceAlertsCard({
  alerts,
  variant,
}: {
  alerts: InvestmentsScreenData["priceAlerts"];
  variant: Variant;
}) {
  const isMobile = variant === "mobile";
  const isDesktop = variant === "desktop";
  return (
    <Panel className={cn("gap-1", isMobile && "p-4", isDesktop && "grow")}>
      <PanelHeader
        title="Alertas de preço"
        subtitle={<CardNote>Aviso por notificação e e-mail</CardNote>}
        titleClassName={isMobile ? "text-18 tracking-normal" : undefined}
        action={
          <CardAction>
            {isMobile ? (
              <Link href="/alertas/novo-preco" className={panelLinkClass}>
                Novo
                <Icon name="plus" size={16} />
              </Link>
            ) : (
              <ButtonLink href="/alertas/novo-preco" size="sm">
                <Icon name="plus" size={18} />
                <span>Novo</span>
              </ButtonLink>
            )}
          </CardAction>
        }
      />
      <CardBody className="grow">
        <PriceAlertList items={alerts} columns={isDesktop ? 3 : 1} />
      </CardBody>
    </Panel>
  );
}
