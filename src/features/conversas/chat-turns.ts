import { create } from "zustand";

import type { ApiError } from "@/lib/api";

/** Lugar da conversa nova, antes de a API devolver o id dela. */
export const NEW_CONVERSATION = "nova";

/** A última pergunta de uma conversa, enquanto a resposta não chega (ou o motivo de não chegar). */
export type ChatTurn = {
  question: string;
  /**
   * "sending": esperando a API aceitar; "streaming": a resposta está chegando; "settling": a conexão
   * fechou e falta a API terminar de gravar a resposta.
   */
  phase: "sending" | "streaming" | "settling" | "failed";
  reply: string;
  /** O que o Guará consulta agora ("suas metas"); null se ainda não consultou nada. */
  lookup: string | null;
  error: ApiError | null;
  /** A API aceitou e gravou a pergunta: uma falha agora é da resposta, não do envio. */
  isQuestionSaved: boolean;
  /** Mensagens deste turno já gravadas (a conversa não as mostra duas vezes). */
  savedIds: string[];
};

type ChatTurnsState = {
  /** Por conversa (`NEW_CONVERSATION` enquanto a conversa nova é criada). */
  turns: Record<string, ChatTurn>;
};

export const useChatTurns = create<ChatTurnsState>(() => ({ turns: {} }));

/** Conexões abertas, para o "Parar a resposta" e para sair da conta no meio de uma. */
const connections = new Map<string, AbortController>();

export const getTurn = (key: string): ChatTurn | undefined => useChatTurns.getState().turns[key];

const isPending = (turn: ChatTurn | undefined): boolean =>
  turn !== undefined && turn.phase !== "failed";

/** Começa um turno. Uma pergunta por vez em cada conversa: com outra em andamento, `false`. */
export function startTurn(key: string, question: string): boolean {
  if (isPending(getTurn(key))) return false;
  const turn: ChatTurn = {
    question,
    phase: "sending",
    reply: "",
    lookup: null,
    error: null,
    isQuestionSaved: false,
    savedIds: [],
  };
  useChatTurns.setState((state) => ({ turns: { ...state.turns, [key]: turn } }));
  return true;
}

/** Muda o turno em andamento; se ele já saiu (a pessoa saiu da conta), não faz nada. */
export function updateTurn(
  key: string,
  change: Partial<ChatTurn> | ((turn: ChatTurn) => Partial<ChatTurn>),
): void {
  useChatTurns.setState((state) => {
    const turn = state.turns[key];
    if (!turn) return state;
    const changes = typeof change === "function" ? change(turn) : change;
    return { turns: { ...state.turns, [key]: { ...turn, ...changes } } };
  });
}

/** Tira o turno: a resposta já está na conversa, ou a pessoa apagou a pergunta que falhou. */
export function dropTurn(key: string): void {
  useChatTurns.setState((state) => {
    const { [key]: _dropped, ...turns } = state.turns;
    return { turns };
  });
}

/** A conversa nova ganhou id: a pergunta passa para ela. */
export function moveNewTurn(conversationId: string): void {
  useChatTurns.setState((state) => {
    const { [NEW_CONVERSATION]: turn, ...turns } = state.turns;
    return turn ? { turns: { ...turns, [conversationId]: turn } } : state;
  });
}

export function openConnection(conversationId: string): AbortSignal {
  const controller = new AbortController();
  connections.set(conversationId, controller);
  return controller.signal;
}

export function closeConnection(conversationId: string): void {
  connections.delete(conversationId);
}

/** Corta a resposta em andamento (a API grava o que já tinha sido escrito, como interrompida). */
export function stopReply(conversationId: string): void {
  connections.get(conversationId)?.abort();
}

/** Ao sair da conta: corta tudo e esquece as perguntas desta conta. */
export function resetChatTurns(): void {
  for (const controller of connections.values()) controller.abort();
  connections.clear();
  useChatTurns.setState({ turns: {} });
}

/** A última pergunta da conversa (`null` = conversa nova) e se ela ainda está em andamento. */
export function useChatTurn(conversationId: string | null) {
  const turn = useChatTurns((state) => state.turns[conversationId ?? NEW_CONVERSATION]);
  return { turn, isBusy: isPending(turn) };
}
