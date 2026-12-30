"use client";

import { useSession } from "@/lib/session";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { NavItem } from "@/lib/navigation";

/** O contador de um destino do menu. Alertas: as notificações não lidas; no protótipo, o do design. */
export function useNavBadge(): (item: Pick<NavItem, "href" | "badge">) => number | undefined {
  const { unreadNotifications } = useCurrentUser();
  const { live } = useSession();
  return ({ href, badge }) => (live && href === "/alertas" ? unreadNotifications : badge);
}
