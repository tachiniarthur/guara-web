"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from "@tanstack/react-query";
import * as z from "zod";

import {
  zChatMessageListDtoOutput,
  zChatSearchDtoOutput,
  zConversationDtoOutput,
  zConversationListDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiRequest, type ApiPath } from "@/lib/api";
import { withCursor } from "@/lib/api-query";

/**
 * Chat com o Lobo Guará (`/v1/chat`): conversas, mensagens e busca. O envio em streaming fica em
 * `chat-turns.ts`. As chaves ficam em `["chat", ...]`, fora da cópia do cache que vai para o
 * navegador (`lib/query-persist`): o conteúdo das conversas nunca é gravado no aparelho.
 */

const MessageContractSchema = zChatMessageListDtoOutput.shape.data.element;
const ChatBlockSchema = MessageContractSchema.shape.blocks.element;
export type ChatBlock = z.infer<typeof ChatBlockSchema>;

export const ChatMessageSchema = MessageContractSchema.extend({
  // Bloco de um tipo que o site ainda não conhece é deixado de lado (a API só acrescenta tipos).
  blocks: z.array(z.unknown()).transform((blocks) =>
    blocks.flatMap((block) => {
      const known = ChatBlockSchema.safeParse(block);
      return known.success ? [known.data] : [];
    }),
  ),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type Conversation = z.infer<typeof zConversationDtoOutput>;

const MessagePageSchema = zChatMessageListDtoOutput.extend({ data: z.array(ChatMessageSchema) });
export type MessagePage = z.infer<typeof MessagePageSchema>;

const SEARCH_KEY = ["chat", "search"] as const;

export const chatKeys = {
  conversations: ["chat", "conversations"] as const,
  conversation: (id: string) => ["chat", "conversation", id] as const,
  messages: (id: string) => ["chat", "messages", id] as const,
  search: (query: string) => [...SEARCH_KEY, query] as const,
};

const CONVERSATIONS_PATH: ApiPath = "/v1/chat/conversations";
const conversationPath = (id: string): ApiPath => `${CONVERSATIONS_PATH}/${id}`;
export const messagesPath = (id: string): ApiPath => `${conversationPath(id)}/messages`;

const MESSAGES_PER_PAGE = 50;
const SEARCH_LIMIT = 20;
const SEARCH_STALE_TIME = 30_000;
/** Menos letras que isso não buscam nada (o mesmo mínimo da API). */
const SEARCH_MIN_LENGTH = 2;

export const isSearchable = (query: string): boolean => query.trim().length >= SEARCH_MIN_LENGTH;

export const createConversation = (): Promise<Conversation> =>
  apiRequest(CONVERSATIONS_PATH, zConversationDtoOutput, { method: "POST", body: {} });

/** Uma página de mensagens, da mais nova para a mais antiga. */
export const fetchMessages = (
  id: string,
  { cursor = "", signal }: { cursor?: string; signal?: AbortSignal } = {},
): Promise<MessagePage> =>
  apiRequest(
    withCursor(`${messagesPath(id)}?limit=${MESSAGES_PER_PAGE}`, cursor),
    MessagePageSchema,
    { signal },
  );

/** Conversas, da mais recente para a mais antiga. */
export function useConversations() {
  return useInfiniteQuery({
    queryKey: chatKeys.conversations,
    queryFn: ({ pageParam, signal }) =>
      apiRequest(withCursor(CONVERSATIONS_PATH, pageParam), zConversationListDtoOutput, { signal }),
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useConversation(id: string | null) {
  return useQuery({
    queryKey: chatKeys.conversation(id ?? ""),
    queryFn: ({ signal }) =>
      apiRequest(conversationPath(id ?? ""), zConversationDtoOutput, { signal }),
    enabled: id !== null,
  });
}

/** Mensagens da conversa: cada página vem da mais nova para a mais antiga. */
export function useMessages(id: string | null) {
  return useInfiniteQuery({
    queryKey: chatKeys.messages(id ?? ""),
    queryFn: ({ pageParam, signal }) => fetchMessages(id ?? "", { cursor: pageParam, signal }),
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor,
    enabled: id !== null,
  });
}

/** Mensagens na ordem de leitura (a mais antiga primeiro). */
export const inReadingOrder = (data: InfiniteData<MessagePage> | undefined): ChatMessage[] =>
  (data?.pages.flatMap((page) => page.data) ?? []).reverse();

/** Põe as mensagens novas no começo da primeira página, que é a das mais novas. */
export function prependMessages(client: QueryClient, id: string, messages: ChatMessage[]): void {
  client.setQueryData<InfiniteData<MessagePage>>(chatKeys.messages(id), (data) => {
    const [first, ...rest] = data?.pages ?? [];
    if (!data || !first) return data;
    const known = new Set(data.pages.flatMap((page) => page.data.map((message) => message.id)));
    const fresh = messages.filter((message) => !known.has(message.id)).reverse();
    return { ...data, pages: [{ ...first, data: [...fresh, ...first.data] }, ...rest] };
  });
}

/** Busca nas conversas. */
export function useChatSearch(text: string) {
  const query = text.trim();
  return useQuery({
    queryKey: chatKeys.search(query),
    queryFn: ({ signal }) =>
      apiRequest(
        `/v1/chat/search?q=${encodeURIComponent(query)}&limit=${SEARCH_LIMIT}`,
        zChatSearchDtoOutput,
        { signal },
      ),
    enabled: isSearchable(query),
    select: (result) => result.data,
    staleTime: SEARCH_STALE_TIME,
  });
}

export function useRenameConversation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      apiRequest(conversationPath(id), zConversationDtoOutput, {
        method: "PATCH",
        body: { title },
      }),
    onSuccess: (conversation) => {
      client.setQueryData(chatKeys.conversation(conversation.id), conversation);
      void client.invalidateQueries({ queryKey: chatKeys.conversations });
      void client.invalidateQueries({ queryKey: SEARCH_KEY });
    },
  });
}

export function useDeleteConversation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest(conversationPath(id), z.undefined(), { method: "DELETE" }),
    onSuccess: (_, id) => {
      client.removeQueries({ queryKey: chatKeys.conversation(id) });
      client.removeQueries({ queryKey: chatKeys.messages(id) });
      void client.invalidateQueries({ queryKey: chatKeys.conversations });
      void client.invalidateQueries({ queryKey: SEARCH_KEY });
    },
  });
}
