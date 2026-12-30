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
import { Panel, PanelHeader } from "@/components/ui/panel";
import { useSession } from "@/lib/session";

import { usePriceAlertsScreen, type PriceAlertsScreenData } from "../alerts-screen";
import { prototypePriceAlerts } from "../prototype";
import { PriceAlertList } from "./price-alert-list";

/** Todos os alertas de preço: com login, os da API; no protótipo, os de exemplo. */
export function PriceAlertsScreen() {
  const { live } = useSession();
  const { data, isError } = usePriceAlertsScreen({ enabled: live });
  const screen = live ? data : prototypePriceAlerts;
  if (!screen) {
    return (
      <Page padding="detail" header={<PriceAlertsMobileHeader />}>
        {isError ? <ErrorBlock /> : <LoadingStatus />}
      </Page>
    );
  }
  return screen.items.length === 0 ? <EmptyPriceAlerts /> : <PriceAlertsBody screen={screen} />;
}

function PriceAlertsMobileHeader() {
  return <MobileHeader title="Alertas de preço" back="/alertas" balanced />;
}

function PriceAlertsBreadcrumb() {
  return (
    <Breadcrumb
      className="hidden flex-wrap @tab:flex"
      items={[{ label: "Alertas", href: "/alertas" }, { label: "Alertas de preço" }]}
    />
  );
}

function PriceAlertsBody({ screen }: { screen: PriceAlertsScreenData }) {
  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<PriceAlertsMobileHeader />}
    >
      <PriceAlertsBreadcrumb />
      <DetailHeader
        title="Alertas de preço"
        subtitle={screen.countLabel}
        actions={<NewAlertLink label="Novo alerta" />}
      />
      <div className="flex flex-col gap-4 @desk:grid @desk:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] @desk:items-stretch @desk:gap-5">
        <Panel className="gap-1 p-5.5">
          <PanelHeader
            title="Vigiados pelo Guará"
            subtitle="Aviso por notificação e e-mail"
            titleClassName="text-19 tracking-normal"
          />
          <PriceAlertList items={screen.items} />
        </Panel>
        <div className="flex min-w-0 flex-col gap-4">
          <PriceAlertsGuide />
        </div>
      </div>
    </Page>
  );
}

function EmptyPriceAlerts() {
  return (
    <Page
      padding="detail"
      fill
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<PriceAlertsMobileHeader />}
    >
      <PriceAlertsBreadcrumb />
      <DetailHeader title="Alertas de preço" subtitle="Nenhum alerta criado" />
      <EmptyStateLayout
        icon="trending-up"
        title="Nenhum alerta de preço"
        message="Escolha uma ação, FII, ETF ou cripto e o valor. Avisamos uma única vez quando o preço chegar lá."
        action={<NewAlertLink label="Criar alerta" />}
        side={<PriceAlertsGuide />}
      />
    </Page>
  );
}

function NewAlertLink({ label }: { label: string }) {
  return (
    <ButtonLink href="/alertas/novo-preco" variant="forest" size="md" className="text-15">
      <Icon name="plus" size={18} />
      <span>{label}</span>
    </ButtonLink>
  );
}

const howItWorks: IconRow[] = [
  {
    icon: "arrow-down",
    title: "Compra",
    text: "Avisa quando o preço cair até o valor escolhido",
  },
  { icon: "arrow-up", title: "Venda", text: "Avisa quando o preço subir até o valor escolhido" },
  { icon: "retry", title: "A cada cotação", text: "Conferimos sempre que a cotação atualiza" },
  {
    icon: "pause",
    title: "Um aviso só",
    text: "Depois de avisar, o alerta pausa até você decidir",
  },
];

function PriceAlertsGuide() {
  return (
    <>
      <GuaraTip named>
        É só dizer o ativo e o preço que eu fico de guarda. Funciona até para ativos que você ainda
        não tem.
      </GuaraTip>
      <GuidePanel title="Como funcionam os alertas" items={howItWorks} />
    </>
  );
}
