"use client";

import { cn } from "@/lib/utils";

import { useChatSearch } from "../api";
import { ConversationItem, type ConversationListSize } from "./conversation-item";
import { ListMessage } from "./list-message";

/** Trecho da busca com os termos (entre « e » na API) em destaque. */
function Snippet({ text }: { text: string }) {
  return text.split(/(«[^»]*»)/g).map((part, index) =>
    part.startsWith("«") && part.endsWith("»") ? (
      <mark key={index} className="rounded-[3px] bg-tucano-bg px-0.5 text-sand">
        {part.slice(1, -1)}
      </mark>
    ) : (
      part
    ),
  );
}

/** Mensagens que têm os termos da busca, com o trecho e a conversa de cada uma. */
export function ConversationSearchResults({
  query,
  size,
  currentId,
  onSelect,
}: {
  query: string;
  size: ConversationListSize;
  currentId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const results = useChatSearch(query);
  if (results.isPending) return <ListMessage size={size}>Buscando…</ListMessage>;
  if (results.isLoadingError) {
    return (
      <ListMessage size={size} onRetry={() => void results.refetch()}>
        Não deu para buscar agora.
      </ListMessage>
    );
  }
  if (results.data.length === 0) {
    return <ListMessage size={size}>Nenhuma conversa com esses termos.</ListMessage>;
  }
  return (
    <ul aria-label="Resultado da busca" className="m-0 flex list-none flex-col gap-0.5 p-0">
      {results.data.map((result) => (
        <ConversationItem
          key={result.messageId}
          id={result.conversationId}
          title={result.conversationTitle}
          time={result.createdLabel}
          isCurrent={result.conversationId === currentId}
          size={size}
          onSelect={onSelect}
        >
          <span className={cn("line-clamp-2 text-caption", size === "lg" ? "text-13" : "text-12")}>
            <Snippet text={result.snippet} />
          </span>
        </ConversationItem>
      ))}
    </ul>
  );
}
