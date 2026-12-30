import type { Conversation } from "./api";

/** Aviso abaixo do campo de mensagem, em todo lugar onde a pessoa conversa com o Guará. */
export const AI_DISCLAIMER = "A IA pode errar. Nada aqui é recomendação de investimento.";

/** Título e linha de baixo do cabeçalho de uma conversa (`null` = conversa nova). */
export function conversationHeading(
  conversationId: string | null,
  conversation: Conversation | undefined,
): { title: string; subtitle: string } {
  if (conversationId === null) return { title: "Nova conversa", subtitle: "Ainda sem mensagens" };
  return {
    title: conversation?.title ?? "Conversa",
    subtitle: conversation?.startedLabel ?? "",
  };
}
