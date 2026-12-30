"use client";

import { shellConfig, type ShellConfig } from "@/lib/navigation";
import { useChatPanel } from "@/stores/chat-panel";

export type ChatLayout = {
  config: ShellConfig;
  /** A conversa está aberta (as páginas de conversa já são o chat em tela cheia). */
  isOpen: boolean;
  /** Painel de conversas fixo à direita, no desktop. */
  hasAside: boolean;
  /** O X do histórico tirou o painel da direita; fica o atalho na borda para reabrir. */
  isAsideHidden: boolean;
  /** Atalho do chat na borda direita, no tablet. */
  hasTabletHandle: boolean;
  /** Atalho do chat na borda direita, no desktop. */
  hasDesktopHandle: boolean;
};

/** Onde o chat aparece na rota: painel à direita, por cima da tela ou só o atalho na borda. */
export function useChatLayout(pathname: string): ChatLayout {
  const config = shellConfig(pathname);
  const open = useChatPanel((state) => state.open);
  const isHistoryHidden = useChatPanel((state) => state.historyHidden);
  const isOpen = open === true && !pathname.startsWith("/conversas");
  const allowsAside = config.aside !== false;
  const isAsideHidden = allowsAside && isHistoryHidden;
  const hasHandle = config.fab && !isOpen;
  return {
    config,
    isOpen,
    hasAside: allowsAside && !isHistoryHidden,
    isAsideHidden,
    hasTabletHandle: hasHandle,
    hasDesktopHandle: isAsideHidden || (!allowsAside && hasHandle),
  };
}
