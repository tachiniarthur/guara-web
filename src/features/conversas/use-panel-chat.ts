"use client";

import { useChatPanel } from "@/stores/chat-panel";

import { useAskGuara } from "./use-ask-guara";
import { useScrollToLatest } from "./use-scroll-to-latest";

/** A conversa aberta no painel: mandar perguntas, a lista que rola até o fim e o texto inicial. */
export function usePanelChat() {
  const conversationId = useChatPanel((state) => state.conversationId);
  const draft = useChatPanel((state) => state.draft);
  const conversationCreated = useChatPanel((state) => state.conversationCreated);
  const askGuara = useAskGuara();
  return {
    conversationId,
    draft,
    /** Muda ao trocar de conversa: a lista e o campo começam de novo. */
    chatKey: conversationId ?? "nova",
    listRef: useScrollToLatest(conversationId),
    ask: (question: string) =>
      askGuara(conversationId, question, { onCreated: conversationCreated }),
  };
}
