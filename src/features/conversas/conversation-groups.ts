import type { Conversation } from "./api";

type ConversationGroup = { key: string; label: string; items: Conversation[] };

/** Conversas agrupadas pelo período da última mensagem, na ordem em que a API manda. */
export function groupConversations(conversations: Conversation[]): ConversationGroup[] {
  const groups: ConversationGroup[] = [];
  for (const conversation of conversations) {
    const last = groups.at(-1);
    if (last?.key === conversation.group.key) last.items.push(conversation);
    else groups.push({ ...conversation.group, items: [conversation] });
  }
  return groups;
}
