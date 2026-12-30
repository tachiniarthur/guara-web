"use client";

import { useSession } from "@/features/acesso/session";
import { useUser } from "@/features/usuario/live";
import type { NavItem } from "@/lib/navigation";

/** O contador de um destino do menu. Alertas: as notificações não lidas; no protótipo, o do design. */
export function useNavBadge(): (item: Pick<NavItem, "href" | "badge">) => number | undefined {
  const { notificacoesNovas } = useUser();
  const { live } = useSession();
  return ({ href, badge }) => (live && href === "/alertas" ? notificacoesNovas : badge);
}
