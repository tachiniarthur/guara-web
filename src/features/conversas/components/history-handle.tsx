"use client";

import { ForestBackdrop } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import { useChatPanel } from "@/stores/chat-panel";

/**
 * Atalho do chat na borda direita (tablet e desktop), no lugar do antigo botão "Conversar": com a
 * textura Mata do Guará. Nas telas com painel de conversas, depois do X do histórico, traz o painel
 * de volta (`shouldRestore`); nas demais, abre o histórico por cima da tela.
 */
export function HistoryHandle({
  shouldRestore = false,
  className,
}: {
  shouldRestore?: boolean;
  className?: string;
}) {
  const restoreHistory = useChatPanel((state) => state.restoreHistory);
  const showHistory = useChatPanel((state) => state.showHistory);
  return (
    <button
      type="button"
      aria-label="Abrir o histórico de conversas"
      title="Abrir o histórico de conversas"
      onClick={shouldRestore ? restoreHistory : showHistory}
      data-motion="panel"
      className={cn(
        // Fundo com a textura Mata do Guará, como os botões "forest" (ex.: Nova conversa).
        "fixed top-[calc(50%-2.5rem)] right-0 isolate z-20 h-20 w-14 pressable items-center justify-center overflow-hidden rounded-l-3xl border border-r-0 border-sand/35 bg-mata text-sand shadow-[0_8px_24px_rgba(0,0,0,.35)]",
        className,
      )}
    >
      <ForestBackdrop overlay="flat" />
      <Icon name="chat" size={32} strokeWidth={1.8} />
    </button>
  );
}
