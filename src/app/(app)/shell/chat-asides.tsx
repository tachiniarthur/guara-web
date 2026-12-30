"use client";

import { useState } from "react";

import { PANEL_EXIT_MS, Presence, useStaysUnder } from "@/components/ui/presence";
import { CHAT_WIDTH, HISTORY_WIDTH } from "@/features/conversas/chat-sizes";
import { ChatPanel } from "@/features/conversas/components/chat-panel";
import { HistoryPanel } from "@/features/conversas/components/history-panel";
import { useMediaQuery, WIDE_DESKTOP_QUERY } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

/**
 * Só o histórico, fixo à direita: a largura do lugar anima de 0 até a final (e volta ao fechar),
 * então a página ao lado se ajusta aos poucos; o painel, com a largura final desde o início, desliza.
 */
export function HistoryAside({ className }: { className?: string }) {
  return (
    <div
      data-motion="aside"
      className={cn("sticky top-0 h-dvh shrink-0 overflow-hidden", HISTORY_WIDTH, className)}
    >
      <HistoryPanel mode="aside" />
    </div>
  );
}

/**
 * Painel fixo à direita a partir de 1600 px. Abrir uma conversa: ela desliza da direita por cima
 * do histórico, o lugar cresce junto (a página se ajusta) e o histórico só sai da tela depois que
 * a conversa chegou. Fechar: o histórico já está por baixo, parado, e a conversa sai deslizando
 * para a direita enquanto o lugar volta à largura do histórico.
 */
export function DockedChat({ isOpen, className }: { isOpen: boolean; className?: string }) {
  // Abaixo de 1600 px este painel fica escondido e a conversa abre por cima.
  const isWide = useMediaQuery(WIDE_DESKTOP_QUERY);
  const isHistoryShown = useStaysUnder(isOpen);
  // Depois de uma conversa, o histórico volta parado (sem a cascata da lista).
  const [cameFromChat, setCameFromChat] = useState(isOpen);
  if (isOpen && !cameFromChat) setCameFromChat(true);
  return (
    <div
      data-motion="aside-slot"
      data-docked={isOpen ? "" : undefined}
      className={cn(
        "sticky top-0 h-dvh shrink-0 overflow-hidden bg-card",
        isOpen ? CHAT_WIDTH : HISTORY_WIDTH,
        className,
      )}
    >
      {/* Preso à borda esquerda: acompanha a página enquanto a conversa o cobre pela direita. */}
      {isHistoryShown && (
        <div inert={isOpen} className={cn("absolute inset-y-0 left-0", HISTORY_WIDTH)}>
          <HistoryPanel mode="aside" isStill={cameFromChat} />
        </div>
      )}
      <Presence show={isOpen} exitMs={PANEL_EXIT_MS}>
        {isOpen && (
          <div data-motion="panel" className={cn("absolute inset-y-0 right-0 z-10", CHAT_WIDTH)}>
            {isWide && <ChatPanel />}
          </div>
        )}
      </Presence>
    </div>
  );
}
