import type { ChatMessage, Conversation } from "./api";

export const CONVERSATION_ID = "11111111-1111-4111-8111-111111111111";
const CREATED_AT = "2026-11-17T17:32:00.000Z";

export const conversationMock = (changes: Partial<Conversation> = {}): Conversation => ({
  id: CONVERSATION_ID,
  title: "Gastos de novembro",
  group: { key: "today", label: "Hoje" },
  lastMessageLabel: "14:32",
  startedLabel: "Hoje, 14:32",
  lastMessageAt: CREATED_AT,
  createdAt: CREATED_AT,
  updatedAt: CREATED_AT,
  ...changes,
});

/** Mensagem com um bloco de texto. */
export const messageMock = (
  role: ChatMessage["role"],
  text: string,
  changes: Partial<ChatMessage> = {},
): ChatMessage => ({
  id: `${role}-${text}`,
  conversationId: CONVERSATION_ID,
  role,
  blocks: [{ type: "text", text }],
  text,
  status: "complete",
  createdAt: CREATED_AT,
  ...changes,
});
