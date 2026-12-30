"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";
import { useChatPanel } from "@/stores/chat-panel";

import { HISTORY_WIDTH } from "../chat-sizes";
import { useConversationSearch } from "../use-conversation-search";
import { ConversationList } from "./conversation-list";
import { ConversationSearchField } from "./conversation-search-field";

/**
 * Histórico de conversas. "aside": painel à direita do desktop, com letras maiores e o atalho para
 * uma conversa nova em tela cheia. "sheet": dentro da gaveta aberta por cima da tela, mais compacto.
 * Abrir uma conversa ou começar uma nova acontece ali mesmo, sem sair da tela.
 */
export function HistoryPanel({
  mode,
  isStill = false,
}: {
  mode: "aside" | "sheet";
  /** Reaparece por baixo de uma conversa que está fechando: já está no lugar, sem cascata. */
  isStill?: boolean;
}) {
  const {
    open,
    conversationId,
    openConversation,
    openCurrent,
    newConversation,
    close,
    hideHistory,
  } = useChatPanel();
  const [isSearching, setIsSearching] = useState(false);
  const search = useConversationSearch();
  const isSheet = mode === "sheet";
  const buttonSize = isSheet ? "sm" : "md";

  return (
    <aside
      aria-label="Histórico de conversas"
      className={cn(
        "flex h-full flex-col bg-card",
        // No desktop fica dentro do lugar animado do app shell (que desliza e empurra a página).
        isSheet ? "w-full" : cn("border-l border-line", HISTORY_WIDTH),
      )}
    >
      <header
        className={cn(
          "flex shrink-0 items-center gap-1 border-b border-line pr-2.5 pl-2",
          isSheet ? "h-17" : "h-[5.0625rem]",
        )}
      >
        {/* Fecha o histórico (no desktop, o painel da direita some; na gaveta, fecha o chat). */}
        <IconButton
          icon="x"
          label={isSheet ? "Fechar o chat" : "Fechar o histórico"}
          variant="ghost"
          size={buttonSize}
          onClick={isSheet ? close : hideHistory}
        />
        <h2 className={cn("m-0 grow font-display font-bold", isSheet ? "text-18" : "text-22")}>
          Conversas
        </h2>
        <IconButton
          icon="search"
          label={isSearching ? "Fechar a busca" : "Buscar conversas"}
          aria-expanded={isSearching}
          variant="ghost"
          size={buttonSize}
          onClick={() => {
            setIsSearching(!isSearching);
            search.setText("");
          }}
        />
        <IconButton
          icon={isSheet ? "chat" : "panel-right"}
          label={isSheet ? "Voltar para a conversa" : "Abrir a conversa atual"}
          variant="ghost"
          size={buttonSize}
          onClick={openCurrent}
        />
        {!isSheet && (
          <Link
            href="/conversas"
            aria-label="Nova conversa em tela cheia"
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-mist hover:bg-shade"
          >
            <Icon name="expand" />
          </Link>
        )}
      </header>
      <div className="flex shrink-0 flex-col gap-3 px-3 pt-3.5">
        {isSearching && (
          <ConversationSearchField value={search.text} onValueChange={search.setText} autoFocus />
        )}
        <Button
          variant="forest"
          size={isSheet ? "md" : "lg"}
          block
          className={isSheet ? "text-14" : "text-15"}
          onClick={() => newConversation()}
        >
          <Icon name="plus" size={18} />
          <span>Nova conversa</span>
        </Button>
      </div>
      {/* Os grupos do histórico entram deslizando um depois do outro enquanto o painel chega. */}
      <div
        className={cn("scrollbar-none grow overflow-y-auto px-2 py-1", !isStill && "chat-cascade")}
      >
        <ConversationList
          currentId={open ? conversationId : undefined}
          onSelect={openConversation}
          query={isSearching ? search.query : ""}
          size={isSheet ? "md" : "lg"}
        />
      </div>
      <div className="border-t border-line px-4.5 pt-3 pb-4.5">
        <Link
          href="/conversas/historico"
          onClick={isSheet ? close : undefined}
          className={cn(
            "flex min-h-6 items-center gap-1 font-bold whitespace-nowrap text-sand underline underline-offset-3",
            isSheet ? "text-14" : "text-15",
          )}
        >
          Ver todas as conversas
          <Icon name="chevron-right" size={16} />
        </Link>
      </div>
    </aside>
  );
}
