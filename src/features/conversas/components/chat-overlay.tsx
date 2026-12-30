"use client";

import { useEffect, useState } from "react";

import { PANEL_EXIT_MS, Presence, useStaysUnder } from "@/components/ui/presence";
import { cn } from "@/lib/utils";
import { useChatPanel } from "@/stores/chat-panel";

import { HISTORY_WIDTH_MD } from "../chat-sizes";
import { ChatPanelBody } from "./chat-panel";
import { ChatSheetBody } from "./chat-sheet";
import { HistoryPanel } from "./history-panel";

/**
 * Conversa por cima da tela: folha que sobe de baixo no celular, gaveta compacta à direita no
 * tablet e a conversa completa (sem escurecer a tela) no desktop. Mostra a conversa ou o
 * histórico, conforme `view`.
 */
export function ChatOverlay({ className }: { className?: string }) {
  const view = useChatPanel((state) => state.view);
  const close = useChatPanel((state) => state.close);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  const history = view === "history";
  // A conversa entra por cima do histórico, que só sai da tela depois que ela chegou.
  const historyShown = useStaysUnder(!history);
  // O histórico só entra deslizando quando o chat abre nele; vindo de uma conversa (que sai
  // deslizando por cima), ele já está parado no lugar.
  const [cameFromChat, setCameFromChat] = useState(!history);
  if (!history && !cameFromChat) setCameFromChat(true);

  return (
    <div className={cn("pointer-events-none fixed inset-0 z-40", className)}>
      <button
        type="button"
        aria-label="Fechar conversa"
        tabIndex={-1}
        onClick={close}
        data-motion="backdrop"
        className={cn(
          "pointer-events-auto absolute inset-0 border-none",
          history
            ? "hidden bg-[rgba(5,8,6,0.55)] md:block"
            : "bg-[rgba(5,9,7,0.6)] md:bg-[rgba(5,9,7,0.45)] lg:hidden",
        )}
      />
      {/*
       * Histórico ↔ conversa: só a conversa se move. Ela entra deslizando por cima do histórico e,
       * ao fechar, sai deslizando para a direita com o histórico já parado por baixo.
       */}
      {historyShown && (
        <div
          role="dialog"
          aria-modal={history}
          aria-label="Histórico de conversas"
          inert={!history}
          data-motion="panel"
          data-still={cameFromChat ? "" : undefined}
          className={cn(
            "pointer-events-auto absolute inset-y-0 right-0 flex w-full flex-col bg-card text-16 shadow-[0_8px_24px_rgba(0,0,0,.35)] md:border-l md:border-line",
            HISTORY_WIDTH_MD,
          )}
        >
          <HistoryPanel mode="sheet" isStill={cameFromChat} />
        </div>
      )}
      <Presence show={!history} exitMs={PANEL_EXIT_MS}>
        {!history && (
          <section
            role="dialog"
            aria-label="Chat"
            // Folha de baixo no celular; painel que desliza da direita no tablet e no desktop.
            data-motion="sheet-panel"
            className="@container pointer-events-auto absolute inset-x-0 top-16 bottom-0 flex flex-col overflow-hidden rounded-t-[1.75rem] border-t border-line-strong bg-canvas text-sand md:inset-x-auto md:top-0 md:right-0 md:w-[27.5rem] md:rounded-none md:border-t-0 md:border-l md:shadow-[-24px_0_64px_rgba(0,0,0,.45)] lg:w-[36.5rem] lg:border-line lg:bg-card"
          >
            <span
              aria-hidden="true"
              className="mt-2.5 mb-0.5 h-1 w-10 shrink-0 self-center rounded-[2px] bg-line-strong md:hidden"
            />
            <div className="flex min-h-0 grow flex-col lg:hidden">
              <ChatSheetBody />
            </div>
            <div className="hidden min-h-0 grow flex-col lg:flex">
              <ChatPanelBody mode="overlay" />
            </div>
          </section>
        )}
      </Presence>
    </div>
  );
}
