"use client";

import { Icon } from "@/components/ui/icon";
import { isNotFoundError } from "@/lib/api";

import { inReadingOrder, useConversation, useMessages } from "../api";
import { NEW_CONVERSATION, useChatTurn } from "../chat-turns";
import { ChatDateChip } from "./message-bubbles";
import { MessageView, type ThreadVariant } from "./message-view";
import { NewConversationStart } from "./new-conversation-start";
import { TurnView } from "./turn-view";

function ThreadError({ isGone, onRetry }: { isGone: boolean; onRetry: () => void }) {
  return (
    <div role="alert" className="mt-auto flex flex-col items-center gap-3 text-center">
      <p className="m-0 text-15 text-mist">
        {isGone ? "Esta conversa não existe mais." : "Não deu para abrir a conversa agora."}
      </p>
      {!isGone && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line-strong bg-card px-4 text-14 font-bold text-sand"
        >
          <Icon name="retry" size={16} />
          Tentar de novo
        </button>
      )}
    </div>
  );
}

/** "Ver mensagens anteriores", no começo da conversa. */
function OlderMessagesButton({
  isLoading,
  hasFailed,
  onLoad,
}: {
  isLoading: boolean;
  hasFailed: boolean;
  onLoad: () => void;
}) {
  return (
    <div className="mx-auto flex flex-col items-center gap-2">
      {hasFailed && !isLoading && (
        <p role="alert" className="m-0 text-13 text-mist">
          Não deu para carregar as mensagens anteriores.
        </p>
      )}
      <button
        type="button"
        disabled={isLoading}
        onClick={onLoad}
        className="h-9 rounded-full border border-line-strong bg-transparent px-4 text-13 font-bold text-sand disabled:opacity-60"
      >
        {isLoading ? "Carregando…" : hasFailed ? "Tentar de novo" : "Ver mensagens anteriores"}
      </button>
    </div>
  );
}

type ChatThreadProps = {
  conversationId: string | null;
  variant: ThreadVariant;
  /** Manda uma pergunta nesta conversa (as sugestões e o "Tentar de novo"). */
  onAsk: (question: string) => void;
};

function SavedThread({
  conversationId,
  variant,
  onAsk,
}: ChatThreadProps & { conversationId: string }) {
  const { turn } = useChatTurn(conversationId);
  const conversation = useConversation(conversationId);
  const messages = useMessages(conversationId);

  if (messages.isPending && !turn) {
    return (
      <p role="status" className="m-0 mt-auto text-center text-14 text-caption">
        Carregando a conversa…
      </p>
    );
  }
  if (messages.isLoadingError && !turn) {
    return (
      <ThreadError
        isGone={isNotFoundError(messages.error)}
        onRetry={() => void messages.refetch()}
      />
    );
  }

  // As mensagens do turno em andamento aparecem uma vez só, no fim.
  const shownInTurn = new Set(turn?.savedIds);
  const saved = inReadingOrder(messages.data).filter((message) => !shownInTurn.has(message.id));

  return (
    <>
      {messages.hasNextPage ? (
        <OlderMessagesButton
          isLoading={messages.isFetchingNextPage}
          hasFailed={messages.isFetchNextPageError}
          onLoad={() => void messages.fetchNextPage()}
        />
      ) : (
        conversation.data && (
          <ChatDateChip isSmall={variant === "page"}>{conversation.data.startedLabel}</ChatDateChip>
        )
      )}
      {saved.map((message) => (
        <MessageView key={message.id} message={message} variant={variant} />
      ))}
      {turn && <TurnView turn={turn} turnKey={conversationId} variant={variant} onRetry={onAsk} />}
    </>
  );
}

/**
 * Mensagens de uma conversa, no estilo do painel (bolhas) ou da página. Conversa nova (`null`):
 * a apresentação do Guará com perguntas para começar, até a primeira pergunta sair.
 */
export function ChatThread({
  conversationId,
  variant,
  onAsk,
  isCompact = false,
}: ChatThreadProps & {
  /** Apresentação da conversa nova em versão curta (painéis). */
  isCompact?: boolean;
}) {
  const { turn } = useChatTurn(conversationId);
  if (conversationId !== null) {
    return <SavedThread conversationId={conversationId} variant={variant} onAsk={onAsk} />;
  }
  if (!turn) return <NewConversationStart isCompact={isCompact} onAsk={onAsk} />;
  return <TurnView turn={turn} turnKey={NEW_CONVERSATION} variant={variant} onRetry={onAsk} />;
}
