import { Button, ButtonLink } from "@/components/ui/button";
import { DetailGrid, DetailList } from "@/components/ui/detail-list";
import { GuaraTip } from "@/components/ui/guara-tip";
import { Icon } from "@/components/ui/icon";
import { ListRow, RowList } from "@/components/ui/list-row";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { StatTile } from "@/components/ui/stat-tile";
import { Tag } from "@/components/ui/tag";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

import type { PriceAlertScreenData } from "../alerts-screen";
import { DirectionStatusTag } from "./price-alert-list";
import { TargetLineChart } from "./target-line-chart";

type AlertProps = { alert: PriceAlertScreenData };

export function AlertSummary({ alert }: AlertProps) {
  const { trigger } = alert;
  return (
    <Panel className="gap-4 p-5.5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-[3.125rem] shrink-0 items-center justify-center rounded-[0.875rem] border border-line bg-canvas font-display text-20 font-bold"
        >
          {alert.symbol.charAt(0)}
        </span>
        <span className="flex grow flex-col leading-[1.3]">
          <strong className="text-20">{alert.symbol}</strong>
          <span className="text-13 text-mist">A cotação pode ter atraso</span>
        </span>
        {trigger ? <TriggeredTag /> : <DirectionStatusTag direction={alert.direction} />}
      </div>
      <div className="grid grid-cols-1 items-stretch gap-2.5 @tab:grid-cols-3">
        <StatTile
          label="Preço-alvo"
          value={alert.target.formatted}
          hint={alert.targetHint}
          valueClassName="text-19"
        />
        <StatTile
          label={trigger ? "Cotação no aviso" : "Cotação agora"}
          value={trigger ? trigger.price.formatted : alert.current.formatted}
          hint={trigger ? trigger.whenLabel : alert.currentHint}
          valueClassName="text-19"
        />
        <StatTile
          label="Distância até o alvo"
          value={trigger ? "atingido" : <span className="lowercase">{alert.distanceLabel}</span>}
          hint={trigger ? "—" : alert.distance.formatted}
          valueClassName={trigger ? "text-19 text-folha" : "text-19 text-tucano"}
        />
      </div>
    </Panel>
  );
}

function TriggeredTag() {
  return (
    <Tag tone="folha" status>
      <Icon name="check" size={14} strokeWidth={2} />
      Disparado
    </Tag>
  );
}

export function AlertActions({ alert }: AlertProps) {
  const { live } = useSession();
  const href = `/alertas/precos/${alert.id}`;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {alert.trigger ? (
        <ButtonLink href={`${href}/editar`} variant="primary" size="sm">
          <Icon name="retry" size={18} />
          <span>Renovar com outro alvo</span>
        </ButtonLink>
      ) : (
        <>
          <ButtonLink href={`${href}/editar`} variant="secondary" size="sm">
            <Icon name="edit" size={18} />
            <span>Editar</span>
          </ButtonLink>
          {/* A API ainda não pausa alertas: só o protótipo mostra. */}
          {!live && (
            <Button variant="secondary" size="sm">
              <Icon name="pause" size={18} />
              <span>Pausar</span>
            </Button>
          )}
        </>
      )}
      <ButtonLink href={`${href}?cancelar`} scroll={false} variant="danger-outline" size="sm">
        <span>Cancelar alerta</span>
      </ButtonLink>
    </div>
  );
}

export function AlertChart({
  alert,
  variant = "narrow",
  className,
}: AlertProps & { variant?: "narrow" | "wide"; className?: string }) {
  const { history, target, currency } = alert;
  return (
    <Panel className={cn("gap-3.5 p-5.5", className)}>
      <PanelHeader
        title="Últimos 30 dias"
        subtitle="Linha verde: seu alvo"
        titleClassName="text-18 tracking-normal"
      />
      <TargetLineChart
        prices={history.prices}
        target={{ cents: target.cents ?? 0, label: `alvo ${target.formatted}` }}
        currency={currency}
        label={history.description}
        variant={variant}
      />
      <DetailGrid
        items={[
          { label: "Mínima em 30 dias", value: history.lowest.formatted },
          { label: "Máxima em 30 dias", value: history.highest.formatted },
        ]}
      />
    </Panel>
  );
}

export function AlertAbout({ alert }: AlertProps) {
  return (
    <Panel className="gap-3.5 p-5.5">
      <PanelHeader title="Sobre o alerta" titleClassName="text-18 tracking-normal" />
      <DetailList items={alert.details} />
    </Panel>
  );
}

export function AlertTriggers({ alert, className }: AlertProps & { className?: string }) {
  const { trigger } = alert;
  return (
    <Panel className={cn("gap-3.5 p-5.5", className)}>
      <PanelHeader title="Disparos" titleClassName="text-18 tracking-normal" />
      {trigger ? (
        <RowList>
          <ListRow
            title={trigger.whenLabel}
            meta={`${trigger.price.formatted}`}
            value={
              <Tag tone="folha" status>
                Disparado
              </Tag>
            }
            divider={false}
          />
        </RowList>
      ) : (
        <p className="m-0 text-14 leading-[1.55] text-mist">
          Ainda não disparou. Quando o preço chegar ao alvo, avisamos uma única vez e o alerta pausa
          até você decidir.
        </p>
      )}
    </Panel>
  );
}

export function NextStepPanel() {
  return (
    <Panel className="grow gap-3.5 p-5.5">
      <PanelHeader title="Próximo passo" titleClassName="text-18 tracking-normal" />
      <p className="m-0 text-14 leading-[1.55] text-mist">
        Defina um novo alvo para continuar acompanhando ou cancele o alerta.
      </p>
    </Panel>
  );
}

export function AlertTip({ alert }: AlertProps) {
  return <GuaraTip named>{alert.tip}</GuaraTip>;
}
