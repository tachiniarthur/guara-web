"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { ErrorToast, OfflineToast } from "@/components/states/status-toast";
import { usePrototypeState } from "@/hooks/use-prototype-state";
import { isUuid } from "@/lib/uuid";
import { useChatPanel } from "@/stores/chat-panel";
import { usePrivacy } from "@/stores/privacy";

/** Avisos dos estados do protótipo (`?estado=erro`, `?estado=sem-internet`). */
const PROTOTYPE_TOASTS = { erro: <ErrorToast />, "sem-internet": <OfflineToast /> };

/**
 * O que o endereço pede em qualquer tela: valores ocultos (`?valores=ocultos`) e o chat aberto
 * (`?chat=nova`, `?chat=historico` ou `?chat=<id da conversa>`).
 */
export function AddressEffects() {
  const params = useSearchParams();
  const shouldHideValues = params.get("valores") === "ocultos";
  const chat = params.get("chat");

  useEffect(() => {
    if (shouldHideValues) usePrivacy.getState().setHidden(true);
  }, [shouldHideValues]);

  useEffect(() => {
    if (!chat) return;
    const { openConversation, newConversation, close } = useChatPanel.getState();
    if (chat === "historico") close();
    else if (chat === "nova") newConversation();
    else if (isUuid(chat)) openConversation(chat);
  }, [chat]);

  return usePrototypeState(PROTOTYPE_TOASTS);
}
