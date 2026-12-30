import type { ReactNode } from "react";

import { CardBody } from "@/components/states/screen-state-context";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon, type IconName } from "@/components/ui/icon";
import { ProgressBar } from "@/components/ui/progress-bar";
import { TextLink } from "@/components/ui/text-link";
import { ASSET_CLASS_COLORS } from "@/lib/asset-classes";
import { EMPTY_VALUE, NO_AMOUNT } from "@/lib/format";

import type { HomeOverview } from "../home-screen";

export type OverviewCardId = "investimentos" | "cobrancas" | "metas" | "alertas";

/** Card resumido da Visão geral: ícone e título, número em destaque, detalhe e link. */
function OverviewCard({
  icon,
  title,
  value,
  caption,
  link,
  children,
}: {
  icon: IconName;
  title: string;
  value: string;
  caption: ReactNode;
  link: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <Card className="gap-3.5">
      <CardHeader
        title={
          <span className="flex items-center gap-2 text-15 font-semibold text-mist">
            <Icon name={icon} size={18} />
            {title}
          </span>
        }
      />
      <CardBody className="flex grow flex-col gap-3.5">
        <div className="flex flex-col gap-1">
          <strong className="font-display text-26 leading-tight font-extrabold tabular-nums">
            {value}
          </strong>
          <span className="text-13 text-mist">{caption}</span>
        </div>
        <div className="grow">{children}</div>
        <TextLink href={link.href} className="self-start">
          {link.label}
        </TextLink>
      </CardBody>
    </Card>
  );
}

/** Enquanto a API responde: os cards com a forma e sem números. */
const LOADING_OVERVIEW: HomeOverview = {
  investments: { total: NO_AMOUNT, caption: "", allocation: [] },
  charges: { monthlyTotal: NO_AMOUNT, caption: "", items: [] },
  goals: { saved: NO_AMOUNT, caption: "", main: null },
  priceAlerts: { countLabel: EMPTY_VALUE, caption: "", nearest: null },
};

/** Um dos cards da Visão geral, com o número principal e um atalho para a tela completa. */
export function HomeOverviewCard({
  id,
  overview = LOADING_OVERVIEW,
}: {
  id: OverviewCardId;
  overview?: HomeOverview;
}) {
  switch (id) {
    case "investimentos":
      return <InvestmentsCard investments={overview.investments} />;
    case "cobrancas":
      return <ChargesCard charges={overview.charges} />;
    case "metas":
      return <GoalsCard goals={overview.goals} />;
    case "alertas":
      return <PriceAlertsCard priceAlerts={overview.priceAlerts} />;
  }
}

function InvestmentsCard({ investments }: { investments: HomeOverview["investments"] }) {
  const { total, caption, allocation } = investments;
  return (
    <OverviewCard
      icon="trending-up"
      title="Investimentos"
      value={total.formatted}
      caption={caption}
      link={{ href: "/investimentos", label: "Ver carteira" }}
    >
      <div
        role="img"
        aria-label={`Alocação: ${allocation.map((slice) => `${slice.label} ${slice.share.formatted}`).join(", ")}`}
        className="flex h-2 origin-left animate-grow-x gap-[2px] overflow-hidden rounded-full"
      >
        {allocation.map((slice) => (
          <span
            key={slice.assetClass}
            style={{
              flexGrow: slice.share.value ?? 0,
              background: ASSET_CLASS_COLORS[slice.assetClass],
            }}
          />
        ))}
      </div>
    </OverviewCard>
  );
}

function ChargesCard({ charges }: { charges: HomeOverview["charges"] }) {
  return (
    <OverviewCard
      icon="repeat"
      title="Próximas cobranças"
      value={charges.monthlyTotal.formatted}
      caption={charges.caption}
      link={{ href: "/assinaturas", label: "Ver assinaturas" }}
    >
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {charges.items.map((charge) => (
          <li key={charge.id} className="flex items-baseline justify-between gap-3 text-14">
            <span className="min-w-0 truncate">
              {charge.name} <span className="text-caption">· {charge.dateLabel}</span>
            </span>
            <strong className="shrink-0 tabular-nums">{charge.amount.formatted}</strong>
          </li>
        ))}
      </ul>
    </OverviewCard>
  );
}

function GoalsCard({ goals: { saved, caption, main } }: { goals: HomeOverview["goals"] }) {
  return (
    <OverviewCard
      icon="target"
      title="Metas"
      value={saved.formatted}
      caption={caption}
      link={{ href: "/metas", label: "Ver metas" }}
    >
      {main && (
        <OverviewProgress
          name={main.name}
          valueLabel={`${main.progressPct}%`}
          progressPct={main.progressPct}
          tone="folha"
          detail={`${main.saved.formatted} de ${main.target.formatted}`}
        />
      )}
    </OverviewCard>
  );
}

function PriceAlertsCard({ priceAlerts }: { priceAlerts: HomeOverview["priceAlerts"] }) {
  const { countLabel, caption, nearest } = priceAlerts;
  return (
    <OverviewCard
      icon="bell"
      title="Alertas de preço"
      value={countLabel}
      caption={caption}
      link={{ href: "/alertas", label: "Ver alertas" }}
    >
      {nearest && (
        <OverviewProgress
          name={nearest.symbol}
          nameNote={nearest.directionLabel}
          valueLabel={nearest.distanceLabel}
          progressPct={nearest.progressPct}
          tone="tucano"
          detail={nearest.condition}
        />
      )}
    </OverviewCard>
  );
}

/** Nome, número, barra e o detalhe embaixo: o destaque dos cards de metas e de alertas. */
function OverviewProgress({
  name,
  nameNote,
  valueLabel,
  progressPct,
  tone,
  detail,
}: {
  name: string;
  nameNote?: string;
  valueLabel: string;
  progressPct: number;
  tone: "folha" | "tucano";
  detail: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 text-14">
        <span className="min-w-0 truncate">
          {name}
          {nameNote && <span className="text-caption"> · {nameNote}</span>}
        </span>
        <strong className="shrink-0 tabular-nums">{valueLabel}</strong>
      </div>
      <ProgressBar value={progressPct} tone={tone} height={8} label={`${name}: ${detail}`} />
      <span className="text-12 text-caption">{detail}</span>
    </div>
  );
}
