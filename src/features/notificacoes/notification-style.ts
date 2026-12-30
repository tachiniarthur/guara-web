import type { IconName } from "@/components/ui/icon";

import type { NotificationItem, NotificationTarget } from "./notifications-screen";

type NotificationStyle = { icon: IconName; className: string };

/** Ícone e tom de cada tipo de aviso, enquanto ele é novo. */
const STYLES: Record<NotificationItem["type"], NotificationStyle> = {
  unusual_transaction: { icon: "alert-triangle", className: "bg-urucum-bg text-urucum" },
  budget_exceeded: { icon: "target", className: "bg-urucum-bg text-urucum" },
  budget_threshold_reached: { icon: "target", className: "bg-tucano-bg text-tucano" },
  price_alert_triggered: { icon: "trending-up", className: "bg-tucano-bg text-tucano" },
  report_ready: { icon: "file", className: "bg-arara-bg text-arara" },
  consent_expiring: { icon: "bank", className: "bg-arara-bg text-arara" },
  consent_expired: { icon: "bank", className: "bg-urucum-bg text-urucum" },
  test: { icon: "bell", className: "bg-arara-bg text-arara" },
};

const READ_CLASS = "bg-shade text-mist";
/** Os de banco continuam pedindo uma ação depois de lidos: não perdem a cor. */
const LASTING_TYPES = new Set<NotificationItem["type"]>(["consent_expiring", "consent_expired"]);

export function notificationStyle({ type, isUnread }: NotificationItem): NotificationStyle {
  const style = STYLES[type];
  return isUnread || LASTING_TYPES.has(type) ? style : { ...style, className: READ_CLASS };
}

const TARGET_HREFS: Record<NotificationTarget["kind"], (id: string) => string> = {
  transaction: (id) => `/gastos/lancamentos/${id}`,
  budget: (id) => `/alertas/tetos/${id}`,
  price_alert: (id) => `/alertas/precos/${id}`,
  report_export: (id) => `/relatorio?exportado=${id}`,
  banks: () => "/perfil",
};

/** O endereço do que o aviso abre. */
export function targetHref({ kind, id }: NotificationTarget): string {
  return TARGET_HREFS[kind](id ? encodeURIComponent(id) : "");
}
