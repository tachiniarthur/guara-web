"use client";

import { useSearchParams } from "next/navigation";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { DeviceNotificationsAlert } from "@/components/states/device-notifications-alert";
import { parseScreenState, type ScreenState } from "@/components/states/screen-state";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { ListFilter } from "@/components/ui/list-filter";
import { useSession } from "@/lib/session";

import { TOPICS } from "../topics";
import { useNotifications } from "../use-notifications";
import { ChannelsPanel, MonthPanel } from "./notification-panels";
import { NotificationList } from "./notification-list";

/**
 * Os exemplos do protótipo pelo endereço: `?estado=` (carregando, erro, vazio…) e
 * `?aparelho=desligado`. Precisa de um `Suspense` em volta.
 */
export function NotificationsFromAddress() {
  const { live } = useSession();
  const params = useSearchParams();
  if (live) return <NotificationsScreen />;
  return (
    <NotificationsScreen
      prototypeState={parseScreenState(params.get("estado") ?? undefined)}
      isDeviceOff={params.get("aparelho") === "desligado"}
    />
  );
}

/** Avisos do Guará: novos e anteriores, com filtro por assunto, e como a pessoa os recebe. */
export function NotificationsScreen({
  prototypeState = null,
  isDeviceOff = false,
}: {
  prototypeState?: ScreenState | null;
  isDeviceOff?: boolean;
}) {
  const notifications = useNotifications(prototypeState);
  const { summary, items, hasFailed, topic, setTopic, markRead, isMarking } = notifications;
  const isLoading = !hasFailed && (!summary || !items);
  const hasUnread = (summary?.unreadCount ?? 0) > 0;
  const panelProps = {
    summary,
    hasFailed: hasFailed && !summary,
    isOffline: prototypeState === "sem-internet",
  };
  const topicLabel = TOPICS.find(({ value }) => value === topic)?.label;

  return (
    <Page
      padding="detail"
      zoom={isDeviceOff ? undefined : 1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={
        <MobileHeader
          title="Notificações"
          back="/"
          balanced
          actions={
            <IconButton
              icon="check"
              label="Marcar todas como lidas"
              variant="ghost"
              disabled={!hasUnread || isMarking}
              onClick={() => markRead("all")}
            />
          }
        />
      }
    >
      <Breadcrumb className="hidden flex-wrap @tab:flex" items={[{ label: "Notificações" }]} />
      {isLoading && <LoadingStatus />}
      <DetailHeader
        title="Notificações"
        subtitle={summary?.unreadLabel ?? "—"}
        actions={
          <Button
            variant="secondary"
            size="sm"
            disabled={!hasUnread || isMarking}
            onClick={() => markRead("all")}
          >
            <Icon name="check" size={18} />
            <span>Marcar todas como lidas</span>
          </Button>
        }
      />
      {isDeviceOff && <DeviceNotificationsAlert />}
      <ListFilter
        options={TOPICS.map(({ label }) => label)}
        value={topicLabel}
        onChange={(label) => setTopic(TOPICS.find((item) => item.label === label)?.value ?? "all")}
        label="Filtrar notificações"
        className="-mr-4 overflow-hidden @tab:mr-0 @tab:flex-wrap"
      />
      <Skeleton active={isLoading}>
        <div className="flex flex-col gap-4 @tab:gap-5 @desk:grid @desk:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @desk:items-stretch">
          <div className="flex min-w-0 flex-col gap-4 @desk:gap-3">
            <NotificationList notifications={notifications} />
          </div>
          <div className="flex min-w-0 flex-col gap-5">
            <ChannelsPanel {...panelProps} />
            {/* O resumo do mês só cabe na coluna da direita do desktop. */}
            <div className="hidden grow flex-col @desk:flex">
              <MonthPanel {...panelProps} />
            </div>
          </div>
        </div>
      </Skeleton>
    </Page>
  );
}
