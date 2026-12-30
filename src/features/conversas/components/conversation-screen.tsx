"use client";

import { notFound } from "next/navigation";

import { isUuid } from "@/lib/uuid";

import { ConversationView } from "./conversation-view";

/** Endereço antigo de uma conversa nova (`/conversas/nova`), que ainda pode estar salvo. */
const NEW_CONVERSATION_ADDRESS = "nova";

/** Uma conversa da pessoa (`/conversas/<id>`). */
export function ConversationScreen({ id }: { id: string }) {
  if (id === NEW_CONVERSATION_ADDRESS) return <ConversationView conversationId={null} />;
  if (!isUuid(id)) notFound();
  return <ConversationView key={id} conversationId={id} />;
}
