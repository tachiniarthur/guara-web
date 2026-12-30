"use client";

import { useEffect, useRef, type RefObject } from "react";

import { useMessages } from "./api";
import { useChatTurn } from "./chat-turns";

/**
 * Lista de mensagens que rola até o fim ao abrir a conversa, a cada mensagem nova e a cada pedaço
 * da resposta. Carregar as mensagens anteriores não conta: a pessoa está lendo o começo.
 *
 * Só a lista rola: o `scrollIntoView` rolaria também o lugar do painel (overflow escondido, largura
 * animando), e a conversa apareceria antes da hora por cima do histórico.
 */
export function useScrollToLatest(conversationId: string | null): RefObject<HTMLDivElement | null> {
  const listRef = useRef<HTMLDivElement>(null);
  const { turn } = useChatTurn(conversationId);
  const messages = useMessages(conversationId);
  const latestId = messages.data?.pages[0]?.data[0]?.id;
  const { phase, lookup } = turn ?? {};
  const replyLength = turn?.reply.length;

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [conversationId, latestId, phase, lookup, replyLength]);

  return listRef;
}
