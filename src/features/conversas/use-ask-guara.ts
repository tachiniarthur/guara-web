"use client";

import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import * as z from "zod";

import { ApiError, apiStream } from "@/lib/api";

import {
  ChatMessageSchema,
  chatKeys,
  createConversation,
  fetchMessages,
  messagesPath,
  prependMessages,
  type ChatMessage,
} from "./api";
import {
  NEW_CONVERSATION,
  closeConnection,
  dropTurn,
  getTurn,
  moveNewTurn,
  openConnection,
  startTurn,
  updateTurn,
} from "./chat-turns";
import { readSse, type SseEvent } from "./sse";

/** Eventos do streaming que a tela usa (a API descreve todos em `POST …/messages`). */
const DeltaSchema = z.object({ text: z.string() });
const ToolSchema = z.object({ label: z.string() });
const SavedMessageSchema = z.object({ message: ChatMessageSchema });
const FailureSchema = z.object({ message: z.string() });

/** Esperas para a API terminar de gravar a resposta depois que a conexão fecha no meio. */
const SETTLE_WAITS = [300, 900, 1_800];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const toApiError = (error: unknown) =>
  error instanceof ApiError ? error : new ApiError("network");

/** Aplica um evento ao turno. Devolve a mensagem gravada, se o evento traz uma. */
function applyEvent(conversationId: string, { event, data }: SseEvent): ChatMessage | null {
  if (event === "delta") {
    const delta = DeltaSchema.safeParse(data);
    if (delta.success) {
      updateTurn(conversationId, (turn) => ({ reply: turn.reply + delta.data.text }));
    }
  } else if (event === "tool") {
    const tool = ToolSchema.safeParse(data);
    if (tool.success) updateTurn(conversationId, { lookup: tool.data.label });
  } else if (event === "message" || event === "reply") {
    const saved = SavedMessageSchema.safeParse(data);
    if (!saved.success) return null;
    const { message } = saved.data;
    updateTurn(conversationId, (turn) => ({ savedIds: [...turn.savedIds, message.id] }));
    return message;
  } else if (event === "error") {
    throw new ApiError("internal", FailureSchema.safeParse(data).data?.message);
  }
  return null;
}

type StreamResult = {
  /** Mensagens que a API gravou durante o streaming. */
  saved: ChatMessage[];
  /** Cortada pela pessoa (ou ao sair da conta): a API grava o que já tinha sido escrito. */
  isStopped: boolean;
  failure: ApiError | null;
};

/** Manda a pergunta e acompanha a resposta até o streaming terminar, falhar ou ser parado. */
async function streamReply(conversationId: string, question: string): Promise<StreamResult> {
  const signal = openConnection(conversationId);
  const saved: ChatMessage[] = [];
  let failure: ApiError | null = null;
  let isDone = false;
  try {
    const body = await apiStream(messagesPath(conversationId), { content: question }, signal);
    updateTurn(conversationId, { phase: "streaming", isQuestionSaved: true });
    for await (const event of readSse(body)) {
      const message = applyEvent(conversationId, event);
      if (message) saved.push(message);
      isDone ||= event.event === "done";
    }
    // O servidor fechou a conexão antes do fim, sem dizer por quê.
    if (!isDone) failure = new ApiError("internal");
  } catch (error) {
    if (!signal.aborted) failure = toApiError(error);
  } finally {
    closeConnection(conversationId);
  }
  return { saved, isStopped: signal.aborted, failure };
}

/**
 * Espera a API gravar a resposta que ficou no meio, para o texto parcial não sumir da tela antes de
 * a conversa trazê-lo. Devolve a pergunta e a resposta, ou nada se a resposta não apareceu.
 */
async function waitForSavedReply(conversationId: string): Promise<ChatMessage[]> {
  for (const wait of SETTLE_WAITS) {
    await sleep(wait);
    if (!getTurn(conversationId)) return [];
    const page = await fetchMessages(conversationId).catch(() => null);
    // A pergunta foi gravada antes: a mais nova ser do Guará quer dizer que ele respondeu.
    const [newest, question] = page?.data ?? [];
    if (newest?.role === "assistant") return question ? [question, newest] : [newest];
  }
  return [];
}

const includesReply = (messages: ChatMessage[]) =>
  messages.some((message) => message.role === "assistant");

/** Busca de novo as mensagens e o histórico (a ordem e o título, que vem da primeira pergunta). */
const refreshConversation = (client: QueryClient, id: string) =>
  Promise.all([
    client.invalidateQueries({ queryKey: chatKeys.messages(id) }),
    client.invalidateQueries({ queryKey: chatKeys.conversations }),
    client.invalidateQueries({ queryKey: chatKeys.conversation(id) }),
  ]);

async function askInConversation(client: QueryClient, id: string, question: string): Promise<void> {
  const { saved: streamed, isStopped, failure } = await streamReply(id, question);
  // Limite, conflito ou sem internet: nada foi gravado, e a pergunta fica como não enviada.
  if (failure && !getTurn(id)?.isQuestionSaved) {
    updateTurn(id, { phase: "failed", error: failure });
    return;
  }

  let saved = streamed;
  const wasCut = !includesReply(streamed) && (isStopped || failure !== null);
  if (wasCut) {
    updateTurn(id, { phase: "settling" });
    const settled = await waitForSavedReply(id);
    if (settled.length > 0) saved = settled;
    updateTurn(id, { savedIds: saved.map((message) => message.id) });
  }
  prependMessages(client, id, saved);
  await refreshConversation(client, id);

  if (failure && !includesReply(saved)) updateTurn(id, { phase: "failed", error: failure });
  else dropTurn(id);
}

/** Cria a conversa e passa a pergunta para ela. `null` se não deu (a pergunta fica como falha). */
async function createForNewTurn(client: QueryClient): Promise<string | null> {
  try {
    const { id } = await createConversation();
    moveNewTurn(id);
    void client.invalidateQueries({ queryKey: chatKeys.conversations });
    return id;
  } catch (error) {
    updateTurn(NEW_CONVERSATION, { phase: "failed", error: toApiError(error) });
    return null;
  }
}

export type AskGuara = (
  conversationId: string | null,
  text: string,
  options?: { onCreated?: (id: string) => void },
) => boolean;

/**
 * Manda a pergunta e acompanha a resposta. Sem conversa (`null`), cria uma antes e avisa o id em
 * `onCreated` (o painel ou a página passam a mostrar ela). Devolve `false`, sem fazer nada, com o
 * texto vazio ou outra pergunta em andamento na conversa.
 */
export function useAskGuara(): AskGuara {
  const client = useQueryClient();
  return (conversationId, text, { onCreated } = {}) => {
    const question = text.trim();
    if (!question || !startTurn(conversationId ?? NEW_CONVERSATION, question)) return false;
    const ask = async () => {
      const id = conversationId ?? (await createForNewTurn(client));
      if (id === null) return;
      if (conversationId === null) onCreated?.(id);
      await askInConversation(client, id, question);
    };
    void ask();
    return true;
  };
}
