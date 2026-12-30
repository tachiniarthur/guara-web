"use client";

import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { useChatPanel } from "@/stores/chat-panel";

import { useConversation } from "../api";
import { AI_DISCLAIMER, conversationHeading } from "../conversation-heading";
import { usePanelChat } from "../use-panel-chat";
import { ChatThread } from "./chat-thread";
import { MessageComposer } from "./message-composer";
import { QuickPrompts } from "./quick-prompts";

/**
 * Chat compacto por cima da tela (celular e tablet): título da conversa, histórico, tela cheia
 * e fechar; as mensagens e o campo com sugestões.
 */
export function ChatSheetBody() {
  const { conversationId, draft, chatKey, listRef, ask } = usePanelChat();
  const close = useChatPanel((state) => state.close);
  const showHistory = useChatPanel((state) => state.showHistory);
  const conversation = useConversation(conversationId);
  const { title, subtitle } = conversationHeading(conversationId, conversation.data);

  return (
    <>
      <header className="flex min-h-16 shrink-0 items-center gap-1 border-b border-line pr-2 pl-4.5">
        <div className="flex min-w-0 grow flex-col leading-[1.3]">
          <strong className="truncate font-display text-18">{title}</strong>
          <span className="text-12 text-caption">{subtitle}</span>
        </div>
        <IconButton
          icon="clock"
          label="Histórico de conversas"
          variant="ghost"
          onClick={showHistory}
        />
        <Link
          href={conversationId ? `/conversas/${conversationId}` : "/conversas"}
          aria-label="Abrir em tela cheia"
          onClick={close}
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-mist hover:bg-shade"
        >
          <Icon name="expand" />
        </Link>
        <IconButton icon="x" label="Fechar o chat" variant="ghost" onClick={close} />
      </header>
      <div
        ref={listRef}
        key={chatKey}
        className="scrollbar-none flex grow animate-chat-slide flex-col gap-4 overflow-y-auto p-4"
      >
        <ChatThread conversationId={conversationId} variant="page" isCompact onAsk={ask} />
      </div>
      <div className="flex shrink-0 flex-col gap-2 border-t border-line bg-canvas px-3 pt-2.5 pb-5">
        <MessageComposer
          key={`${chatKey}-${draft}`}
          conversationId={conversationId}
          onAsk={ask}
          defaultValue={draft}
          placeholder="Pergunte qualquer coisa"
          header={
            conversationId && (
              <QuickPrompts conversationId={conversationId} onAsk={ask} className="-mr-3" />
            )
          }
          footer={<p className="m-0 text-center text-12 text-caption">{AI_DISCLAIMER}</p>}
        />
      </div>
    </>
  );
}
