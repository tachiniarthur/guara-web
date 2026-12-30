import { useState } from "react";

import type { ScreenState } from "@/components/states/screen-state";
import { useSession } from "@/lib/session";

import {
  useMarkNotificationsRead,
  useNotificationItems,
  useNotificationsSummary,
  type NotificationItem,
  type NotificationsSummary,
  type NotificationTopic,
} from "./notifications-screen";
import { PROTOTYPE_NOTIFICATIONS, PROTOTYPE_SUMMARY } from "./prototype";

export type Notifications = {
  topic: NotificationTopic;
  setTopic: (topic: NotificationTopic) => void;
  /** `undefined` enquanto carrega ou se falhou. */
  summary: NotificationsSummary | undefined;
  items: NotificationItem[] | undefined;
  hasFailed: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMore: () => void;
  /** Marca um aviso (pelo id) ou todos (`"all"`) como lidos. */
  markRead: (target: string) => void;
  isMarking: boolean;
};

/** Os avisos da conta. No protótipo, os de exemplo no estado pedido no endereço. */
export function useNotifications(prototypeState: ScreenState | null): Notifications {
  const { live } = useSession();
  const [topic, setTopic] = useState<NotificationTopic>(
    prototypeState === "vazio-filtro" ? "investments" : "all",
  );
  const summary = useNotificationsSummary({ enabled: live });
  const list = useNotificationItems(topic, { enabled: live });
  const mark = useMarkNotificationsRead();

  if (!live) return { ...prototypeNotifications(prototypeState, topic), topic, setTopic };
  return {
    topic,
    setTopic,
    summary: summary.data,
    items: list.data,
    hasFailed: (!summary.data && summary.isError) || (!list.data && list.isError),
    hasMore: list.hasNextPage,
    isLoadingMore: list.isFetchingNextPage,
    loadMore: () => void list.fetchNextPage(),
    markRead: (target) => mark.mutate(target),
    isMarking: mark.isPending,
  };
}

function prototypeNotifications(
  state: ScreenState | null,
  topic: NotificationTopic,
): Omit<Notifications, "topic" | "setTopic"> {
  const isMissing = state === "carregando" || state === "erro";
  const isEmpty = state === "vazio";
  const items = PROTOTYPE_NOTIFICATIONS.filter(
    (item) => !isEmpty && (topic === "all" || item.topic === topic),
  );
  const summary: NotificationsSummary = isEmpty
    ? {
        ...PROTOTYPE_SUMMARY,
        unreadCount: 0,
        unreadLabel: "Nenhuma nova",
        month: { ...PROTOTYPE_SUMMARY.month, items: [] },
      }
    : PROTOTYPE_SUMMARY;
  return {
    summary: isMissing ? undefined : summary,
    items: isMissing ? undefined : items,
    hasFailed: state === "erro",
    hasMore: false,
    isLoadingMore: false,
    loadMore: () => {},
    markRead: () => {},
    isMarking: false,
  };
}
