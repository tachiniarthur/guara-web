"use client";

import { useRouter } from "next/navigation";

import { ValueBars } from "@/components/charts/value-bars";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ListRow, RowList } from "@/components/ui/list-row";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { StatTile } from "@/components/ui/stat-tile";
import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/utils";

import { useIgnoreSubscription, type SubscriptionDetailData } from "../subscriptions-screen";

/** Cobrança já feita e a prevista com o preço novo. */
const CHARGE_COLOR = "#93A198";
const RAISED_CHARGE_COLOR = "#F2C230";

type PanelProps = { subscription: SubscriptionDetailData; className?: string };

/** Nome, conta e os valores da assinatura. */
export function SubscriptionSummaryPanel({ subscription }: PanelProps) {
  const { name, detail, scheduleLabel, accountLabel, amount, priceIncrease } = subscription;
  const isYearly = subscription.period === "yearly";
  return (
    <Panel className="gap-4 p-5.5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-[3.375rem] shrink-0 items-center justify-center rounded-[0.875rem] border border-line bg-canvas font-display text-22 font-bold"
        >
          {name.charAt(0)}
        </span>
        <span className="flex grow flex-col leading-[1.3]">
          <strong className="text-20">{name}</strong>
          <span className="text-13 text-mist">
            {[detail, scheduleLabel].filter(Boolean).join(" · ")}
          </span>
        </span>
        {subscription.status === "stopped" && (
          <Tag tone="neutral" status>
            Parou de cobrar
          </Tag>
        )}
        {priceIncrease && (
          <Tag tone="tucano" status>
            <Icon name="arrow-up" size={14} strokeWidth={2} />
            {priceIncrease.label}
          </Tag>
        )}
      </div>
      <div className="grid grid-cols-1 items-stretch gap-2.5 @tab:grid-cols-3">
        <StatTile
          label={isYearly ? "Valor por ano" : "Valor por mês"}
          value={amount.formatted}
          hint={priceIncrease ? `desde ${priceIncrease.since}` : accountLabel}
          valueClassName="text-19"
        />
        <StatTile
          label="Próxima cobrança"
          value={subscription.nextChargeLabel}
          hint={`${amount.formatted} · ${accountLabel}`}
          valueClassName="text-19"
        />
        <StatTile
          label="Por ano"
          value={subscription.yearlyTotal.formatted}
          hint={subscription.yearlyNote}
          valueClassName="text-19"
        />
      </div>
    </Panel>
  );
}

export function PriceIncreasePanel({
  increase,
}: {
  increase: NonNullable<SubscriptionDetailData["priceIncrease"]>;
}) {
  return (
    <Panel className="gap-3.5 p-5.5">
      <PanelHeader title="Aumento de preço" titleClassName="text-18 tracking-normal" />
      <p className="m-0 text-14 leading-[1.55] text-mist">
        Passou de <strong className="text-sand">{increase.previous.formatted}</strong> para{" "}
        <strong className="text-sand">{increase.current.formatted}</strong> {increase.periodLabel} (
        {increase.percentLabel}). A primeira cobrança com o preço novo é a de {increase.since}.
      </p>
      <Note tone="tucano">{increase.yearlyNote}</Note>
    </Panel>
  );
}

export function ChargeHistoryPanel({
  subscription,
  isWide = false,
  className,
}: PanelProps & { isWide?: boolean }) {
  const { history, period, priceIncrease } = subscription;
  return (
    <Panel className={cn("gap-3.5 p-5.5", className)}>
      <PanelHeader
        title="Histórico de cobranças"
        subtitle={history.summary}
        titleClassName="text-18 tracking-normal"
      />
      <ValueBars
        width={isWide ? 900 : 340}
        height={isWide ? 200 : 150}
        label={history.description}
        items={history.bars.map(({ label, amount, isForecast }) => ({
          label,
          value: amount.cents ?? 0,
          display: amount.formatted,
          color: isForecast && priceIncrease ? RAISED_CHARGE_COLOR : CHARGE_COLOR,
        }))}
      />
      {history.recentCharges.length > 0 ? (
        <RowList>
          {history.recentCharges.map((charge, index) => (
            <ListRow
              key={`${charge.dateLabel}-${index}`}
              title={period === "yearly" ? "Cobrança anual" : "Cobrança mensal"}
              meta={charge.dateLabel}
              value={charge.amount.formatted}
            />
          ))}
        </RowList>
      ) : (
        <p className="m-0 text-14 text-mist">Nenhuma cobrança encontrada neste período.</p>
      )}
      {history.forecastNote && (
        <p className="m-0 text-12 leading-[1.55] text-caption">{history.forecastNote}</p>
      )}
    </Panel>
  );
}

export function UsagePanel({ className }: { className?: string }) {
  return (
    <Panel className={cn("gap-3.5 p-5.5", className)}>
      <PanelHeader title="Uso recente" titleClassName="text-18 tracking-normal" />
      <span className="font-display text-30 leading-[1.1] font-extrabold tracking-[-0.01em]">
        —
      </span>
      <p className="m-0 text-14 leading-[1.55] text-mist">
        O Guará vê só a cobrança no cartão. Não dá para saber pelo banco se você tem usado.
      </p>
    </Panel>
  );
}

/** Como cancelar no serviço e, se não for assinatura, como tirar da lista. */
export function CancelPanel({ subscription, className }: PanelProps) {
  const router = useRouter();
  const ignore = useIgnoreSubscription(subscription.id);
  return (
    <Panel className={cn("gap-3.5 p-5.5", className)}>
      <PanelHeader title="Como cancelar" titleClassName="text-18 tracking-normal" />
      <ol className="m-0 flex flex-col gap-1.5 pl-5 text-14 leading-normal text-mist">
        {subscription.cancelSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <Note tone="neutral">
        O Guará não cancela por você e não tem acesso à sua conta no serviço.
      </Note>
      <div className="flex items-center gap-2.5">
        <Button
          variant="ghost"
          size="sm"
          disabled={ignore.isPending || ignore.isSuccess}
          onClick={() =>
            ignore.mutate(undefined, { onSuccess: () => router.replace("/assinaturas") })
          }
        >
          <Icon name="x" size={18} />
          <span>Não é assinatura</span>
        </Button>
      </div>
      {ignore.isError && (
        <p role="alert" className="m-0 text-13 text-urucum">
          {ignore.error.message}
        </p>
      )}
    </Panel>
  );
}

function Note({ tone, children }: { tone: "tucano" | "neutral"; children: string }) {
  const isHighlighted = tone === "tucano";
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-[0.875rem] px-3.5 py-3 text-13 leading-normal text-sand",
        isHighlighted ? "bg-tucano-bg" : "bg-shade",
      )}
    >
      <span className={cn("mt-px", isHighlighted ? "text-tucano" : "text-mist")}>
        <Icon name={isHighlighted ? "info-lg" : "lock"} size={16} />
      </span>
      <span>{children}</span>
    </div>
  );
}
