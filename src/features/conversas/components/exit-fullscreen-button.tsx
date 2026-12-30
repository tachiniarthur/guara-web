"use client";

import { useRouter } from "next/navigation";

import { IconButton } from "@/components/ui/icon-button";
import { useChatPanel } from "@/stores/chat-panel";

/** "Sair da tela cheia": volta para a última tela do app com o chat aberto nesta conversa. */
export function ExitFullscreenButton({ conversationId }: { conversationId: string | null }) {
  const router = useRouter();
  const { openConversation, newConversation, lastScreen } = useChatPanel();
  return (
    <IconButton
      icon="minimize"
      label="Sair da tela cheia"
      variant="ghost"
      onClick={() => {
        if (conversationId) openConversation(conversationId);
        else newConversation();
        router.push(lastScreen);
      }}
    />
  );
}
