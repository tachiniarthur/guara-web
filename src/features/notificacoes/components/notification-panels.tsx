import Link from "next/link";

import { OFFLINE_NOTE } from "@/components/states/screen-state";
import { ErrorBlock, NoDataBlock } from "@/components/states/state-block";
import { DetailList } from "@/components/ui/detail-list";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader, panelLinkClass } from "@/components/ui/panel";

import type { NotificationsSummary } from "../notifications-screen";

type PanelProps = {
  summary: NotificationsSummary | undefined;
  hasFailed: boolean;
  isOffline: boolean;
};

const OfflineNote = () => <span className="text-tucano">{OFFLINE_NOTE}</span>;

/** Por onde chega cada tipo de aviso. */
export function ChannelsPanel({ summary, hasFailed, isOffline }: PanelProps) {
  return (
    <Panel className="p-5.5">
      <PanelHeader
        title="Como você recebe os avisos"
        subtitle={isOffline ? <OfflineNote /> : "Cada aviso de teto chega uma vez por mês"}
        titleClassName="text-18 tracking-normal"
      />
      {hasFailed ? (
        <ErrorBlock />
      ) : (
        <>
          <DetailList items={summary?.channels ?? []} />
          <Link href="/configuracoes" className={panelLinkClass}>
            Mudar em Configurações
            <Icon name="chevron-right" size={16} />
          </Link>
        </>
      )}
    </Panel>
  );
}

/** Quantos avisos de cada tipo saíram no mês. */
export function MonthPanel({ summary, hasFailed, isOffline }: PanelProps) {
  const isEmpty = summary?.month.items.length === 0;
  return (
    <Panel className="grow p-5.5">
      <PanelHeader
        title="Neste mês"
        subtitle={isOffline ? <OfflineNote /> : summary?.month.subtitle}
        titleClassName="text-18 tracking-normal"
      />
      {hasFailed && <ErrorBlock />}
      {!hasFailed && isEmpty && <NoDataBlock />}
      {!hasFailed && !isEmpty && <DetailList items={summary?.month.items ?? []} />}
    </Panel>
  );
}
