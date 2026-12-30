"use client";

import { BottomNav } from "@/components/layout/bottom-nav";
import { ConversarFabCompact } from "@/components/layout/conversar-fab";
import { PANEL_EXIT_MS, Presence } from "@/components/ui/presence";
import { ChatOverlay } from "@/features/conversas/components/chat-overlay";
import { HistoryHandle } from "@/features/conversas/components/history-handle";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

import { DockedChat, HistoryAside } from "./chat-asides";
import { ReportChatAside } from "./report-chat-aside";
import type { ChatLayout } from "./use-chat-layout";

/** Painel de conversas, chat por cima, atalhos do chat e barra inferior de cada rota. */
export function ShellChrome({ chat }: { chat: ChatLayout }) {
  const { config, isOpen, hasAside, isAsideHidden, hasTabletHandle } = chat;
  // A conversa fixa do Relatório no tablet é um exemplo do protótipo; com login, o chat comum.
  const { live } = useSession();

  return (
    <>
      {config.tabletChat && !live && !isOpen && (
        <ReportChatAside className="hidden min-[68.75rem]:flex lg:hidden" />
      )}
      {/*
       * Painéis fixos à direita (desktop): entram deslizando da direita e a página se ajusta junto;
       * ao fechar (ou trocar histórico ↔ conversa) saem pelo mesmo caminho.
       */}
      {/* De 1200 a 1599 px: só o histórico (a conversa abre por cima); ele fica parado. */}
      <Presence show={hasAside} exitMs={PANEL_EXIT_MS}>
        {hasAside && <HistoryAside className="hidden lg:block xl:hidden" />}
      </Presence>
      {/*
       * A partir de 1600 px: o histórico e, por cima dele, a conversa. Só o painel que abre ou
       * fecha se move; o histórico entra e sai sozinho apenas pelo X dele e pelo atalho da borda.
       */}
      <Presence show={hasAside} exitMs={PANEL_EXIT_MS}>
        {hasAside && <DockedChat isOpen={isOpen} className="hidden xl:block" />}
      </Presence>
      {/* O chat por cima entra deslizando da direita e, ao fechar, sai pelo mesmo caminho. */}
      <Presence show={isOpen} exitMs={PANEL_EXIT_MS}>
        {isOpen && <ChatOverlay className={hasAside ? "xl:hidden" : undefined} />}
      </Presence>
      {/* O chat abre pelo atalho da borda direita (o mesmo do Início) em todas as telas. */}
      <Presence show={isAsideHidden} exitMs={PANEL_EXIT_MS}>
        {isAsideHidden && <HistoryHandle shouldRestore className="hidden lg:flex" />}
      </Presence>
      {hasTabletHandle && (
        <HistoryHandle className={cn("hidden md:flex", config.aside !== false && "lg:hidden")} />
      )}
      {config.mobileFab && (
        <ConversarFabCompact position={config.mobileFab} className="md:hidden" />
      )}
      {config.bottomNav && <BottomNav className="md:hidden" />}
    </>
  );
}
