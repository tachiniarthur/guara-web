"use client";

import Link from "next/link";

import { GuaraAvatar } from "@/components/ui/guara-avatar";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { MataArt } from "@/components/ui/mata-art";
import { guara } from "@/lib/guara";
import { cn } from "@/lib/utils";
import { useChatPanel } from "@/stores/chat-panel";

import { CHAT_WIDTH } from "../chat-sizes";
import { AI_DISCLAIMER } from "../conversation-heading";
import { usePanelChat } from "../use-panel-chat";
import { ChatThread } from "./chat-thread";
import { MessageComposer } from "./message-composer";
import { QuickPrompts } from "./quick-prompts";

/** Cabeçalho, conversa e campo de mensagem. Igual nos dois modos; só os botões do topo mudam. */
export function ChatPanelBody({ mode }: { mode: "docked" | "overlay" }) {
  const { conversationId, draft, chatKey, listRef, ask } = usePanelChat();
  const close = useChatPanel((state) => state.close);
  const newConversation = useChatPanel((state) => state.newConversation);
  const isDocked = mode === "docked";
  const buttonSize = isDocked ? "lg" : "md";

  return (
    <>
      <div aria-hidden="true" className="relative h-[4.375rem] shrink-0 overflow-hidden bg-mata">
        <MataArt className="absolute inset-0 size-full" align="right" />
        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,26,22,0.05)_0%,rgba(18,26,22,0.45)_60%,var(--guara-card)_100%)]" />
      </div>
      <header className="flex h-20 shrink-0 items-center gap-2 border-b border-line px-4 md:gap-3 md:px-6">
        {/* Fecha a conversa: no painel fixo, volta ao histórico; por cima da tela, fecha o chat. */}
        <IconButton
          icon="x"
          label={isDocked ? "Fechar a conversa" : "Fechar o chat"}
          variant="ghost"
          size={buttonSize}
          onClick={close}
        />
        <GuaraAvatar size={40} variant="ring" />
        <div className="flex min-w-0 grow flex-col leading-[1.25]">
          <strong className="font-display text-22">{guara.name}</strong>
          <span className="truncate text-13 text-caption">Seu assistente de IA</span>
        </div>
        {/* Começa uma conversa nova ali mesmo (o histórico volta pelo X ou pelo atalho da borda). */}
        <IconButton
          icon="chat-plus"
          label="Nova conversa"
          size={buttonSize}
          onClick={() => newConversation()}
        />
        {/* Abre esta conversa em tela cheia. */}
        <Link
          href={conversationId ? `/conversas/${conversationId}` : "/conversas"}
          aria-label="Abrir em tela cheia"
          onClick={close}
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full border border-line-strong text-mist hover:bg-shade hover:text-sand",
            isDocked ? "size-12" : "size-11",
          )}
        >
          <Icon name="expand" />
        </Link>
      </header>
      <div ref={listRef} className="scrollbar-none flex grow flex-col overflow-y-auto p-4 md:p-6">
        {/*
         * mt-auto: a conversa curta fica embaixo; a longa rola desde o começo. Trocar de conversa
         * (ou começar uma nova) entra deslizando devagar, sem trocar seco.
         */}
        <div key={chatKey} className="mt-auto flex animate-chat-slide flex-col gap-5">
          <ChatThread conversationId={conversationId} variant="panel" isCompact onAsk={ask} />
        </div>
      </div>
      <MessageComposer
        key={`${chatKey}-${draft}`}
        conversationId={conversationId}
        onAsk={ask}
        defaultValue={draft}
        placeholder="Pergunte ao Guará"
        className="shrink-0 gap-3 px-4 pt-4 pb-6 md:px-6 md:pb-7"
        header={conversationId && <QuickPrompts conversationId={conversationId} onAsk={ask} />}
        footer={<p className="m-0 text-center text-13 text-caption">{AI_DISCLAIMER}</p>}
      />
    </>
  );
}

/** Conversa fixa à direita (janelas extragrandes das telas com painel lateral). */
export function ChatPanel() {
  return (
    <aside
      aria-label="Conversa"
      // Dentro do lugar animado do app shell: entra deslizando no lugar do histórico.
      className={cn("flex h-full flex-col border-l border-line bg-card text-16", CHAT_WIDTH)}
    >
      <ChatPanelBody mode="docked" />
    </aside>
  );
}
