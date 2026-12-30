"use client";

import { cn } from "@/lib/utils";

import { isSearchable, useConversations } from "../api";
import { groupConversations } from "../conversation-groups";
import { ConversationItem, type ConversationListSize } from "./conversation-item";
import { ConversationSearchResults } from "./conversation-search-results";
import { ListMessage } from "./list-message";

type ConversationListProps = {
  size?: ConversationListSize;
  /** Conversa aberta (destacada). */
  currentId?: string | null;
  /** Com `onSelect`, cada item abre a conversa no painel; sem ele, leva à página da conversa. */
  onSelect?: (id: string) => void;
  /** Com texto (2 letras ou mais), mostra o resultado da busca no lugar do histórico. */
  query?: string;
  headingClassName?: string;
};

function History({
  size = "md",
  currentId,
  onSelect,
  headingClassName,
}: Omit<ConversationListProps, "query">) {
  const conversations = useConversations();
  if (conversations.isPending) {
    return <ListMessage size={size}>Carregando as conversas…</ListMessage>;
  }
  if (conversations.isLoadingError) {
    return (
      <ListMessage size={size} onRetry={() => void conversations.refetch()}>
        Não deu para carregar as conversas.
      </ListMessage>
    );
  }
  const items = conversations.data.pages.flatMap((page) => page.data);
  if (items.length === 0) {
    return <ListMessage size={size}>Suas conversas com o Guará vão aparecer aqui.</ListMessage>;
  }

  const { hasNextPage, isFetchingNextPage, isFetchNextPageError } = conversations;
  const canLoadMore = hasNextPage && (isFetchingNextPage || !isFetchNextPageError);

  return (
    <>
      {groupConversations(items).map((group) => (
        <div key={group.key}>
          <h3
            className={cn(
              "mt-2.5 mr-0 mb-0.5 ml-2.5 font-bold tracking-[.1em] text-caption uppercase",
              size === "lg" ? "text-13" : "text-12",
              headingClassName,
            )}
          >
            {group.label}
          </h3>
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
            {group.items.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                id={conversation.id}
                title={conversation.title}
                time={conversation.lastMessageLabel}
                isCurrent={conversation.id === currentId}
                size={size}
                onSelect={onSelect}
              />
            ))}
          </ul>
        </div>
      ))}
      {isFetchNextPageError && !isFetchingNextPage && (
        <ListMessage size={size} onRetry={() => void conversations.fetchNextPage()}>
          Não deu para carregar as mais antigas.
        </ListMessage>
      )}
      {canLoadMore && (
        <button
          type="button"
          disabled={isFetchingNextPage}
          onClick={() => void conversations.fetchNextPage()}
          className="mx-2.5 mt-2 h-9 self-start rounded-full border border-line-strong bg-transparent px-4 text-13 font-bold text-sand disabled:opacity-60"
        >
          {isFetchingNextPage ? "Carregando…" : "Ver conversas mais antigas"}
        </button>
      )}
    </>
  );
}

/**
 * Conversas com o Guará agrupadas por período (painel lateral, painel de conversa e tela de
 * histórico). Com `query`, os trechos das conversas que têm aqueles termos.
 */
export function ConversationList({
  query = "",
  size = "md",
  headingClassName,
  ...props
}: ConversationListProps) {
  return isSearchable(query) ? (
    <ConversationSearchResults query={query} size={size} {...props} />
  ) : (
    <History size={size} headingClassName={headingClassName} {...props} />
  );
}
